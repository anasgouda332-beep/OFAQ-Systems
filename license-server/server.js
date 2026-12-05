const express = require('express');
const Database = require('better-sqlite3');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json({ limit: '32kb' }));
const PORT = Number(process.env.PORT || 8787);
const ADMIN_TOKEN = process.env.OFAQ_ADMIN_TOKEN;
const PRIVATE_KEY_PATH = process.env.OFAQ_PRIVATE_KEY || path.join(__dirname, 'keys', 'private.pem');
const db = new Database(path.join(__dirname, 'licenses.sqlite'));
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS licenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key_hash TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  expires_at INTEGER,
  status TEXT NOT NULL DEFAULT 'active',
  device_id TEXT,
  device_name TEXT,
  created_at INTEGER NOT NULL,
  activated_at INTEGER
);
`);
const q = {
  find: db.prepare('SELECT * FROM licenses WHERE key_hash=?'),
  all: db.prepare('SELECT id,label,expires_at,status,device_name,created_at,activated_at,device_id FROM licenses ORDER BY id DESC'),
  insert: db.prepare('INSERT INTO licenses(key_hash,label,expires_at,created_at) VALUES(?,?,?,?)'),
  bind: db.prepare('UPDATE licenses SET device_id=?,device_name=?,activated_at=? WHERE id=?'),
  status: db.prepare('UPDATE licenses SET status=? WHERE id=?'),
  unbind: db.prepare('UPDATE licenses SET device_id=NULL,device_name=NULL,activated_at=NULL WHERE id=?')
};
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const makeKey = () => 'OFAQ-' + crypto.randomBytes(3).toString('hex').toUpperCase() + '-' + crypto.randomBytes(3).toString('hex').toUpperCase() + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
function admin(req,res,next) {
  if (!ADMIN_TOKEN || req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) return res.status(401).json({message:'غير مصرح.'});
  next();
}
function signLicense(row, deviceId) {
  if (!fs.existsSync(PRIVATE_KEY_PATH)) throw new Error('Signing key missing');
  const payload = {
    product:'OFAQ-HR', licenseId:row.id, deviceId,
    label:row.label, issuedAt:Date.now(), expiresAt:row.expires_at || null
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.sign('RSA-SHA256', Buffer.from(body), fs.readFileSync(PRIVATE_KEY_PATH)).toString('base64url');
  return `${body}.${signature}`;
}
app.post('/api/activate', (req,res) => {
  const {licenseKey,deviceId,deviceName} = req.body || {};
  if (typeof licenseKey!=='string' || typeof deviceId!=='string' || deviceId.length>300) return res.status(400).json({message:'بيانات التفعيل غير مكتملة.'});
  const row=q.find.get(sha(licenseKey.trim().toUpperCase()));
  if (!row || row.status!=='active') return res.status(403).json({message:'كود الترخيص غير صحيح أو موقوف.'});
  if (row.expires_at && Date.now()>row.expires_at) return res.status(403).json({message:'انتهت صلاحية الترخيص.'});
  if (row.device_id && row.device_id!==deviceId) return res.status(409).json({message:'هذا الترخيص مرتبط بجهاز آخر. تواصل مع مسؤول OFAQ.'});
  if (!row.device_id) q.bind.run(deviceId,String(deviceName||'Windows').slice(0,120),Date.now(),row.id);
  const fresh=q.find.get(row.key_hash);
  res.json({token:signLicense(fresh,deviceId)});
});
app.post('/api/refresh', (req,res) => {
  const {token,deviceId}=req.body||{};
  try {
    const [body,sig]=String(token||'').split('.');
    const pubPath=path.join(__dirname,'keys','public.pem');
    if (!fs.existsSync(pubPath)) throw new Error();
    const ok=crypto.verify('RSA-SHA256',Buffer.from(body),fs.readFileSync(pubPath),Buffer.from(sig,'base64url'));
    if (!ok) throw new Error();
    const p=JSON.parse(Buffer.from(body,'base64url').toString());
    const row=db.prepare('SELECT * FROM licenses WHERE id=?').get(p.licenseId);
    if (!row || row.status!=='active' || row.device_id!==deviceId || p.deviceId!==deviceId || (row.expires_at && Date.now()>row.expires_at)) throw new Error();
    res.json({token:signLicense(row,deviceId)});
  } catch { res.status(403).json({message:'الترخيص غير صالح أو تم إيقافه.'}); }
});
app.get('/api/admin/licenses',admin,(req,res)=>res.json(q.all.all().map(x=>({...x,device_id:x.device_id?'مربوط':'—'}))));
app.post('/api/admin/licenses',admin,(req,res)=>{
  const {label,days}=req.body||{};
  const key=makeKey();
  const expires=Number(days)>0?Date.now()+Number(days)*86400000:null;
  const result=q.insert.run(sha(key),String(label||'عميل جديد').slice(0,100),expires,Date.now());
  res.json({id:result.lastInsertRowid,key,expiresAt:expires});
});
app.post('/api/admin/licenses/:id/revoke',admin,(req,res)=>{
  const id=Number(req.params.id); q.status.run('revoked',id); res.json({ok:true});
});
app.post('/api/admin/licenses/:id/activate',admin,(req,res)=>{
  const id=Number(req.params.id); q.status.run('active',id); res.json({ok:true});
});
app.post('/api/admin/licenses/:id/unbind',admin,(req,res)=>{
  const id=Number(req.params.id); q.unbind.run(id); res.json({ok:true});
});
app.get('/health',(_req,res)=>res.json({ok:true,service:'OFAQ License Service'}));
app.use(express.static(path.join(__dirname,'public')));
app.listen(PORT,()=>console.log(`OFAQ License Server listening on ${PORT}`));
