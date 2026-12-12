import { encrypt, decrypt } from './crypto.js';
const directory = new URL('./', location.href).pathname;
export const prefix = 'iVualt-v1:' + directory + ':';
let database;
export async function connect() {
  database = await new Promise((resolve, reject) => {
    const request = indexedDB.open(prefix + 'encrypted', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('vault');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  navigator.storage?.persist?.().catch(() => {});
  return read();
}
export function read() {
  return new Promise((resolve, reject) => {
    const req = database.transaction('vault').objectStore('vault').get('state');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function usage() {
  const space = await navigator.storage?.estimate?.();
  const persistent = await navigator.storage?.persisted?.();
  return (
    (space
      ? `${(space.usage / 1048576).toFixed(2)} / ${Math.round(space.quota / 1048576)} MB`
      : 'ไม่ทราบขนาด') + (persistent ? ' · เก็บถาวร' : ' · ระบบอาจล้างพื้นที่')
  );
}
export async function commit(previous, key, data, options = {}) {
  const box = await encrypt(key, data);
  const next = { ...previous, ...options, box, revision: crypto.randomUUID() };
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('vault', 'readwrite');
    const store = transaction.objectStore('vault');
    let conflict = false;
    const req = store.get('state');
    req.onsuccess = () => {
      if (req.result?.revision !== previous?.revision) {
        conflict = true;
        transaction.abort();
        return;
      }
      store.put(next, 'state');
    };
    transaction.oncomplete = () => resolve(next);
    transaction.onabort = () =>
      reject(Error(conflict ? 'คลังเปลี่ยนในอีกแท็บ กรุณาโหลดใหม่' : 'บันทึกไม่ได้ ตรวจสอบพื้นที่ว่าง'));
  });
}
export function download(box) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(box)], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `backup-${new Date().toISOString().slice(0, 10)}.ivualt.json`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export async function backupData(file, key) {
  const vault = await decrypt(key, JSON.parse(await file.text()));
  if (
    !Array.isArray(vault?.profiles) ||
    !vault.profiles.length ||
    !Array.isArray(vault.items) ||
    !Array.isArray(vault.log) ||
    !vault.settings
  )
    throw Error('ข้อมูลไม่ครบ');
  const profiles = new Set(),
    items = new Set();
  const string = (value) => typeof value === 'string';
  function requireValid(valid) {
    if (!valid) throw Error('ข้อมูลสำรองไม่สมบูรณ์');
  }
  for (const profile of vault.profiles) {
    requireValid(
      profile &&
        string(profile.id) &&
        profile.id &&
        !profiles.has(profile.id) &&
        string(profile.name) &&
        string(profile.symbol) &&
        string(profile.color),
    );
    profiles.add(profile.id);
  }
  for (const event of vault.log) requireValid(event && Number.isFinite(event.at) && string(event.event));
  for (const item of vault.items) {
    requireValid(
      item &&
        Number.isInteger(item.type) &&
        item.type >= 0 &&
        item.type < 6 &&
        profiles.has(item.profile),
    );
    requireValid(
      string(item.id) &&
        item.id &&
        !items.has(item.id) &&
        string(item.title) &&
        string(item.tags) &&
        string(item.note),
    );
    requireValid(
      Number.isFinite(item.created) && Number.isFinite(item.updated) && Number.isFinite(item.changed),
    );
    for (const [key, value] of Object.entries(item)) {
      if (
        ![
          'type',
          'fields',
          'history',
          'images',
          'favorite',
          'used',
          'created',
          'changed',
          'updated',
          'deleted',
        ].includes(key)
      )
        requireValid(string(value));
    }
    requireValid(
      Array.isArray(item.fields) &&
        item.fields.every(
          (f) =>
            f && string(f.name) && string(f.value) && ['text', 'secret', 'url', 'date'].includes(f.kind),
        ),
    );
    requireValid(
      Array.isArray(item.images) &&
        item.images.every((src) => string(src) && /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(src)),
    );
    requireValid(
      Array.isArray(item.history) &&
        item.history.every((h) => h && string(h.value) && Number.isFinite(h.at)),
    );
    items.add(item.id);
  }
  return vault;
}
export function merge(target, source) {
  for (const profile of source.profiles) {
    if (!target.profiles.some((p) => p.id === profile.id)) target.profiles.push(profile);
  }
  for (const item of source.items) {
    const found = target.items.find((i) => i.id === item.id);
    if (!found) target.items.push(item);
    else if (JSON.stringify(found) !== JSON.stringify(item))
      target.items.push({ ...item, id: crypto.randomUUID(), title: item.title + ' (สำเนา)' });
  }
}
export function csv(text) {
  const rows = [];
  let row = [],
    field = '',
    quoted = false;
  text = text.replace(/^\uFEFF/, '');
  const header = text.split(/\r?\n/)[0];
  const separator = header.includes(',') ? ',' : header.includes(';') ? ';' : '\t';
  for (let i = 0; i <= text.length; i++) {
    const c = text[i] ?? '\n';
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === separator || c === '\n' || c === '\r')) {
      row.push(field);
      field = '';
      if (c !== separator) {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else field += c;
  }
  if (quoted || rows.length < 2) throw Error('CSV ไม่สมบูรณ์');
  const keys = rows.shift().map((k) => k.toLowerCase().replace(/[\s_-]/g, ''));
  if (!keys.some((k) => ['password', 'loginpassword', 'รหัสผ่าน'].includes(k)))
    throw Error('ไม่พบคอลัมน์รหัสผ่าน');
  return rows.map((values) => {
    if (values.length !== keys.length) throw Error('จำนวนคอลัมน์ CSV ไม่ตรงกัน');
    const get = (...names) => names.map((n) => values[keys.indexOf(n)]).find(Boolean) || '';
    const url = get('url', 'website', 'loginuri', 'uri', 'ที่อยู่เว็บไซต์');
    const user = get('username', 'loginusername', 'email', 'login', 'ชื่อผู้ใช้');
    return {
      title: get('name', 'title', 'ชื่อ') || url || user || 'CSV',
      url,
      user,
      pass: get('password', 'loginpassword', 'รหัสผ่าน'),
      otp: get('otpauth', 'logintotp', 'totp', 'onetimepassword', 'otp'),
      note: get('notes', 'note', 'หมายเหตุ'),
      tags: get('tags', 'folder'),
    };
  });
}
export async function compress(file) {
  if (!/^image\/(jpeg|jpg|png|webp|heic|heif)$/i.test(file.type)) throw Error('กรุณาเลือกรูปภาพที่รองรับ');
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.83);
  } finally {
    URL.revokeObjectURL(url);
  }
}
