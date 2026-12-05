const { app, BrowserWindow, ipcMain, safeStorage, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { machineIdSync } = require('node-machine-id');

const APP_ID = 'com.ofaqsystems.hr';
let configuredApi = 'https://ofaq-license-service.anasmohamedgouda99.workers.dev';
try {
  const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
  if (cfg.licenseApiUrl) configuredApi = cfg.licenseApiUrl;
} catch {}
const LICENSE_API = process.env.OFAQ_LICENSE_API || configuredApi;
const GRACE_DAYS = 7;
const PUBLIC_KEY_PATH = path.join(__dirname, 'public.pem');
let mainWindow;
let machineId;

app.setAppUserModelId(APP_ID);
app.commandLine.appendSwitch('disable-features', 'AutofillServerCommunication');

function getMachineId() {
  try { return machineIdSync(true); }
  catch { return crypto.createHash('sha256').update(`${process.platform}|${process.arch}|${app.getPath('userData')}`).digest('hex'); }
}


function secureDataPath() { return path.join(app.getPath('userData'), 'hr-data.dat'); }
function readSecureData() {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('تشفير بيانات الجهاز غير متاح.');
  try {
    const encrypted = fs.readFileSync(secureDataPath());
    const raw = safeStorage.decryptString(encrypted);
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}
function writeSecureData(data) {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('تشفير بيانات الجهاز غير متاح.');
  const raw = JSON.stringify(data);
  if (Buffer.byteLength(raw, 'utf8') > 20 * 1024 * 1024) throw new Error('حجم البيانات المحلية تجاوز الحد الآمن.');
  const encrypted = safeStorage.encryptString(raw);
  const target = secureDataPath();
  const temp = `${target}.tmp`;
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  fs.writeFileSync(temp, encrypted, { mode: 0o600 });
  fs.renameSync(temp, target);
}
ipcMain.on('ofaq:storage-get', (event, key) => {
  try {
    const data = readSecureData();
    event.returnValue = Object.prototype.hasOwnProperty.call(data, String(key)) ? data[String(key)] : null;
  } catch (error) { event.returnValue = { __ofaqError: error.message }; }
});
ipcMain.on('ofaq:storage-set', (event, key, value) => {
  try {
    const data = readSecureData();
    data[String(key)] = String(value);
    writeSecureData(data);
    event.returnValue = true;
  } catch (error) { event.returnValue = { __ofaqError: error.message }; }
});

function licenseFile() { return path.join(app.getPath('userData'), 'license.dat'); }

function readLicense() {
  try {
    const raw = fs.readFileSync(licenseFile());
    if (!safeStorage.isEncryptionAvailable()) return null;
    return JSON.parse(safeStorage.decryptString(raw));
  } catch { return null; }
}

function saveLicense(license) {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('تعذر استخدام تشفير نظام التشغيل لحفظ الترخيص.');
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  fs.writeFileSync(licenseFile(), safeStorage.encryptString(JSON.stringify(license)));
}

function verifySignedLicense(token) {
  const [body, signature] = String(token || '').split('.');
  if (!body || !signature || !fs.existsSync(PUBLIC_KEY_PATH)) return null;
  try {
    const key = fs.readFileSync(PUBLIC_KEY_PATH, 'utf8');
    const valid = crypto.verify('RSA-SHA256', Buffer.from(body), key, Buffer.from(signature, 'base64url'));
    if (!valid) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.product !== 'OFAQ-HR' || payload.deviceId !== machineId) return null;
    if (payload.expiresAt && Date.now() > payload.expiresAt) return null;
    return payload;
  } catch { return null; }
}

function licenseStatus() {
  const saved = readLicense();
  if (!saved?.token) return { active: false, reason: 'not_activated' };
  const payload = verifySignedLicense(saved.token);
  if (!payload) return { active: false, reason: 'invalid_or_wrong_device' };
  const last = Number(saved.lastOnlineCheck || 0);
  const withinGrace = last && Date.now() - last <= GRACE_DAYS * 86400000;
  if (!withinGrace && !saved.lastOnlineCheck) return { active: false, reason: 'online_check_required' };
  return { active: true, expiresAt: payload.expiresAt, graceDays: GRACE_DAYS };
}

async function activateLicense(key) {
  let response;
  try {
    response = await fetch(`${LICENSE_API}/api/activate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ licenseKey: key, deviceId: machineId, deviceName: `${process.platform} ${process.arch}`, appVersion: app.getVersion() })
    });
  } catch (error) {
    const code = error?.cause?.code || error?.cause?.message || error?.message || 'unknown';
    throw new Error(`فشل الاتصال بخادم التفعيل (${LICENSE_API}). التفاصيل: ${code}`);
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.token) throw new Error(result.message || 'تعذر تفعيل الترخيص.');
  const payload = verifySignedLicense(result.token);
  if (!payload) throw new Error('التوقيع غير صالح. راجع إعداد مفتاح الترخيص العام.');
  saveLicense({ token: result.token, lastOnlineCheck: Date.now() });
  return { ok: true, expiresAt: payload.expiresAt };
}

async function refreshStoredLicense() {
  const saved = readLicense();
  if (!saved?.token) return false;
  try {
    const response = await fetch(`${LICENSE_API}/api/refresh`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: saved.token, deviceId: machineId })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.token) return false;
    if (!verifySignedLicense(result.token)) return false;
    saveLicense({ token: result.token, lastOnlineCheck: Date.now() });
    return true;
  } catch {
    const last = Number(saved.lastOnlineCheck || 0);
    return Boolean(last && Date.now() - last <= GRACE_DAYS * 86400000 && verifySignedLicense(saved.token)) ? null : false;
  }
}

function createWindow(file, options = {}) {
  mainWindow = new BrowserWindow({
    width: 1440, height: 950, minWidth: 1050, minHeight: 700,
    show: false, autoHideMenuBar: true,
    backgroundColor: '#061524',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      webSecurity: true, devTools: !app.isPackaged
    },
    ...options
  });
  mainWindow.removeMenu();
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const allowed = url.startsWith('file://');
    if (!allowed) event.preventDefault();
  });
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
  mainWindow.loadFile(path.join(__dirname, file));
}

ipcMain.handle('ofaq:license-status', () => licenseStatus());
ipcMain.handle('ofaq:activate', async (_event, key) => {
  if (typeof key !== 'string' || key.trim().length < 8 || key.length > 100) throw new Error('أدخل كود تفعيل صحيح.');
  return activateLicense(key.trim());
});

app.whenReady().then(async () => {
  machineId = getMachineId();
  Menu.setApplicationMenu(null);
  const saved = readLicense();
  const refreshed = saved ? await refreshStoredLicense() : false;
  const status = licenseStatus();
  if (status.active && (refreshed === true || refreshed === null)) {
    createWindow('frontend/index.html');
  } else {
    createWindow('license.html', { width: 560, height: 680, minWidth: 480, minHeight: 600, resizable: false });
  }
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow('license.html'); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
