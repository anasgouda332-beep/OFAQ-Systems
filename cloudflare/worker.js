const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
};
const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", ...cors }
});
const enc = new TextEncoder();
const b64u = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4)), c=>c.charCodeAt(0));
const sha = async s => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s))), b=>b.toString(16).padStart(2,"0")).join("");
const getPrivateKey = async env => crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(env.OFAQ_PRIVATE_KEY_B64),c=>c.charCodeAt(0)), {name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"}, false, ["sign"]);
async function signLicense(env, row, deviceId) {
  const payload = { product:"OFAQ-HR", licenseId:row.id, deviceId, label:row.label, issuedAt:Date.now(), expiresAt:row.expires_at || null };
  const body = b64u(enc.encode(JSON.stringify(payload)));
  const key = await getPrivateKey(env);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(body));
  return `${body}.${b64u(sig)}`;
}
function isAdmin(request, env) {
  const expected = env.OFAQ_ADMIN_TOKEN;
  const got = request.headers.get("Authorization") || "";
  return !!expected && got === `Bearer ${expected}`;
}
async function handle(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers:cors});
  if (url.pathname === "/health") return json({ok:true,service:"OFAQ Cloudflare License Service"});
  if (url.pathname === "/api/public-key" && request.method === "GET") {
    return new Response(env.OFAQ_PUBLIC_KEY || "", {headers:{...cors,"content-type":"text/plain; charset=utf-8"}});
  }
  if (url.pathname === "/api/activate" && request.method === "POST") {
    const body = await request.json().catch(()=>({}));
    const licenseKey = String(body.licenseKey||"").trim().toUpperCase();
    const deviceId = String(body.deviceId||"");
    const deviceName = String(body.deviceName||"Windows").slice(0,120);
    if (!licenseKey || deviceId.length<8 || deviceId.length>300) return json({message:"بيانات التفعيل غير مكتملة."},400);
    const row = await env.DB.prepare("SELECT * FROM licenses WHERE key_hash=?").bind(await sha(licenseKey)).first();
    if (!row || row.status!=="active") return json({message:"كود الترخيص غير صحيح أو موقوف."},403);
    if (row.expires_at && Date.now()>row.expires_at) return json({message:"انتهت صلاحية الترخيص."},403);
    if (row.device_id && row.device_id!==deviceId) return json({message:"هذا الترخيص مرتبط بجهاز آخر. تواصل مع مسؤول OFAQ."},409);
    if (!row.device_id) {
      const result = await env.DB.prepare("UPDATE licenses SET device_id=?,device_name=?,activated_at=? WHERE id=? AND device_id IS NULL AND status='active'").bind(deviceId,deviceName,Date.now(),row.id).run();
      const fresh = await env.DB.prepare("SELECT * FROM licenses WHERE id=?").bind(row.id).first();
      if (!fresh || fresh.device_id!==deviceId) return json({message:"تعذر ربط الترخيص بهذا الجهاز."},409);
    }
    const fresh = await env.DB.prepare("SELECT * FROM licenses WHERE id=?").bind(row.id).first();
    return json({token:await signLicense(env,fresh,deviceId)});
  }
  if (url.pathname === "/api/refresh" && request.method === "POST") { let refreshStage="request";
    const body=await request.json().catch(()=>({}));
    try {
      const [encoded,signature]=String(body.token||"").split(".");
      if(!encoded||!signature||!env.OFAQ_PUBLIC_KEY) throw new Error("bad token");
      const pem=env.OFAQ_PUBLIC_KEY.replace(/-----BEGIN PUBLIC KEY-----|-----END PUBLIC KEY-----|\s/g,"");
      refreshStage="public-key"; const der=Uint8Array.from(atob(pem),c=>c.charCodeAt(0));
      const publicKey=await crypto.subtle.importKey("spki",der,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
      refreshStage="signature"; const valid=await crypto.subtle.verify("RSASSA-PKCS1-v1_5",publicKey,unb64u(signature),enc.encode(encoded));
      if(!valid) throw new Error("bad signature");
      refreshStage="payload"; const payload=JSON.parse(new TextDecoder().decode(unb64u(encoded)));
      refreshStage="record"; const row=await env.DB.prepare("SELECT * FROM licenses WHERE id=?").bind(payload.licenseId).first();
      if(!row||row.status!=="active"||row.device_id!==body.deviceId||payload.deviceId!==body.deviceId||(row.expires_at&&Date.now()>row.expires_at)) throw new Error("inactive");
      refreshStage="sign"; return json({token:await signLicense(env,row,body.deviceId)});
    } catch { return json({message:"الترخيص غير صالح أو تم إيقافه.", reason:refreshStage},403); }
  }
  if (url.pathname.startsWith("/api/admin/")) {
    if(!isAdmin(request,env)) return json({message:"غير مصرح."},401);
    if(url.pathname==="/api/admin/licenses" && request.method==="GET") {
      const {results=[]}=await env.DB.prepare("SELECT id,label,expires_at,status,device_name,created_at,activated_at,CASE WHEN device_id IS NULL THEN '—' ELSE 'مربوط' END AS device_id FROM licenses ORDER BY id DESC").all();
      return json(results);
    }
    if(url.pathname==="/api/admin/licenses" && request.method==="POST") {
      const body=await request.json().catch(()=>({}));
      const label=String(body.label||"").trim().slice(0,100);
      const days=body.days===""||body.days===null||body.days===undefined?0:Number(body.days);
      if(!label) return json({message:"اكتب اسم العميل."},400);
      if(!Number.isFinite(days)||days<0||days>3650) return json({message:"مدة الترخيص غير صحيحة."},400);
      const key="OFAQ-"+crypto.randomUUID().slice(0,8).toUpperCase()+"-"+crypto.randomUUID().slice(0,8).toUpperCase()+"-"+crypto.randomUUID().slice(0,8).toUpperCase();
      const expires=days>0?Date.now()+days*86400000:null;
      const result=await env.DB.prepare("INSERT INTO licenses(key_hash,label,expires_at,status,created_at) VALUES(?,?,?,'active',?)").bind(await sha(key),label,expires,Date.now()).run();
      return json({id:result.meta.last_row_id,key,expiresAt:expires});
    }
    const match=url.pathname.match(/^\/api\/admin\/licenses\/(\d+)\/(revoke|activate|unbind)$/);
    if(match && request.method==="POST") {
      const id=Number(match[1]), action=match[2];
      if(action==="revoke") await env.DB.prepare("UPDATE licenses SET status='revoked' WHERE id=?").bind(id).run();
      if(action==="activate") await env.DB.prepare("UPDATE licenses SET status='active' WHERE id=?").bind(id).run();
      if(action==="unbind") await env.DB.prepare("UPDATE licenses SET device_id=NULL,device_name=NULL,activated_at=NULL WHERE id=?").bind(id).run();
      return json({ok:true});
    }
  }
  return env.ASSETS.fetch(request);
}
export default { fetch: handle };
