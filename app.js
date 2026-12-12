import * as security from './crypto.js';
import * as db from './storage.js';
import { setMotion, feedback } from './motion3d.js';

const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const uid = () => crypto.randomUUID();
const date = (t) => new Date(t).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' });
const paths = {
  lock: 'M5 10H19V21H5Z M8 10V7A4 4 0 0 1 16 7V10M12 14V17',
  sun: 'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V3M12 21V23M1 12H3M21 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
  moon: 'M20 15A9 9 0 0 1 9 3A9.3 9.3 0 1 0 20 15Z',
  all: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  star: 'M12 2L15 9 22 9 17 14 18 21 12 17 6 21 7 14 2 9 9 9Z',
  key: 'M14 13A6 6 0 1 0 11 10L3 18V21H7V18H10ZM17 7H17.2',
  id: 'M2 4H22V20H2ZM12 15Q8 11 5 15M10 10A2 2 0 1 1 6 10A2 2 0 1 1 10 10M15 9H19M15 13H18',
  bank: 'M2 5H22V19H2ZM2 10H22M6 15H10',
  note: 'M5 2H19V16L13 22H5ZM13 22V16H19M9 7H15M9 11H13',
  wifi: 'M2 8Q12 -1 22 8M5 12Q12 5 19 12M8 16Q12 12 16 16M12 20H12.2',
  doc: 'M5 2H14L20 8V22H5ZM14 2V8H20M9 13H16M9 17H13',
  shield: 'M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 12L11 15 16 9',
  trash: 'M3 6H21M9 6V3H15V6M5 6L6 21H18L19 6M10 10V17M14 10V17',
  search: 'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
  copy: 'M9 8H20V21H9ZM5 16H3V3H15V5',
  filter: 'M3 7H8M12 7H21M3 17H13M17 17H21M8 5H12V9H8ZM13 15H17V19H13Z',
  settings:
    'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12M12 1V4M12 20V23M1 12H4M20 12H23',
  menu: 'M3 5H21M3 12H21M3 19H21',
  erase: 'M9 5H22V19H9L2 12ZM12 9L18 15M12 15L18 9',
  edit: 'M4 16L16 4 20 8 8 20 3 21ZM13 7L17 11',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
  back: 'M15 5L8 12 15 19',
  close: 'M6 6L18 18M18 6L6 18',
  plus: 'M12 4V20M4 12H20',
  log: 'M3 11A9 9 0 1 1 5 18M2 6V11H7M12 7V12L16 14',
  expand: 'M4 9V4H9M15 4H20V9M4 15V20H9M15 20H20V15',
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
function btn(action, text, value = '', cls = '', title = '') {
  return `<button type="button" class="${cls}" data-action="${action}" data-value="${esc(value)}" ${title ? `aria-label="${esc(title)}" title="${esc(title)}"` : ''}>${text}</button>`;
}
const ib = (a, i, t, v = '', cls = '') => btn(a, icon(i), v, cls, t);
const options = (pairs, selected) =>
  pairs
    .map(
      ([v, t]) =>
        `<option value="${esc(v)}" ${String(v) === String(selected) ? 'selected' : ''}>${esc(t)}</option>`,
    )
    .join('');
const select = (id, label, pairs, value) =>
  `<label>${label}<select id="${id}">${options(pairs, value)}</select></label>`;
const input = (id, label, value = '', type = 'text', extra = '') =>
  `<label>${label}<input id="${id}" type="${type}" value="${esc(value)}" autocomplete="off" ${extra}></label>`;
const check = (id, label, on) =>
  `<label class="check"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}>${label}</label>`;
const types = ['รหัสผ่าน', 'บัตรประจำตัว', 'บัตรและบัญชี', 'โน้ตลับ', 'Wi-Fi', 'เอกสาร'];
const symbols = ['key', 'id', 'bank', 'note', 'wifi', 'doc'];
const fields = [
  [
    ['url', 'เว็บไซต์', 'url'],
    ['user', 'Username / Email'],
    ['pass', 'รหัสผ่าน', 'secret'],
    ['otp', '2FA · Base32 หรือ otpauth://', 'secret'],
    ['question', 'คำถามกันลืม'],
  ],
  [
    ['thai', 'ชื่อ-นามสกุล (ไทย)'],
    ['english', 'ชื่อ-นามสกุล (อังกฤษ)'],
    ['national', 'เลขบัตรประชาชน', 'secret'],
    ['passport', 'เลขพาสปอร์ต', 'secret'],
    ['issue', 'วันออกบัตร', 'date'],
    ['expiry', 'วันหมดอายุ', 'date'],
    ['birth', 'วันเกิด', 'date'],
    ['blood', 'กรุ๊ปเลือด'],
    ['phone', 'เบอร์โทร'],
    ['email', 'อีเมล'],
    ['address', 'ที่อยู่'],
    ['contact', 'ผู้ติดต่อฉุกเฉิน'],
  ],
  [
    ['holder', 'ชื่อบนบัตร'],
    ['number', 'เลขบัตร', 'secret'],
    ['expiry', 'วันหมดอายุ', 'date'],
    ['cvv', 'CVV', 'secret'],
    ['atm', 'PIN ของ ATM', 'secret'],
    ['bank', 'ชื่อธนาคาร'],
    ['account', 'เลขบัญชี'],
    ['promptpay', 'PromptPay'],
  ],
  [['codes', 'ข้อความลับ / Recovery Codes', 'area']],
  [
    ['ssid', 'ชื่อเครือข่าย (SSID)'],
    ['protocol', 'ประเภทความปลอดภัย', 'protocol'],
    ['pass', 'รหัสผ่าน', 'secret'],
    ['ip', 'IP เราเตอร์'],
  ],
  [
    ['license', 'License Key', 'secret'],
    ['email', 'อีเมลที่ลงทะเบียน'],
    ['expiry', 'วันต่ออายุ', 'date'],
  ],
];
const defaults = { minutes: 5, clipboard: 30, privacy: true, motion: 'full' };
function entry(type, profile, data = {}) {
  const now = Date.now();
  return {
    id: uid(),
    profile,
    type,
    title: '',
    fields: [],
    history: [],
    images: [],
    tags: '',
    note: '',
    created: now,
    updated: now,
    changed: now,
    used: 0,
    ...data,
  };
}
function seed() {
  const id = uid();
  const future = (days) => new Date(Date.now() + 86400000 * days).toISOString().slice(0, 10);
  return {
    profiles: [{ id, name: 'ส่วนตัว', color: '#80caef', symbol: '✦' }],
    settings: { ...defaults },
    log: [],
    items: [
      entry(0, id, {
        title: 'Apple Account / iCloud',
        user: 'arin@example.com',
        url: 'https://account.apple.com',
        pass: 'Luna#Blue72!skY',
        otp: 'JBSWY3DPEHPK3PXP',
        question: 'เมืองที่ชอบที่สุด',
        tags: 'Apple, ส่วนตัว',
        favorite: true,
        note: 'บัญชีตัวอย่าง · โปรดเปลี่ยนรหัสหลักก่อนเก็บข้อมูลจริง',
      }),
      entry(2, id, {
        title: 'iVualt Obsidian Platinum',
        holder: 'ARIN SIRI',
        number: '4111111111111111',
        bank: 'iVualt Bank',
        expiry: future(730),
        cvv: '123',
        atm: '000000',
        account: '000-0-00000-0',
        promptpay: '0800000000',
        favorite: true,
      }),
      entry(1, id, {
        title: 'บัตรประชาชน',
        thai: 'อริน สิริ',
        english: 'Arin Siri',
        national: '0 0000 00000 00 0',
        issue: '2020-01-01',
        expiry: future(70),
        birth: '1995-03-01',
        blood: 'O',
        phone: '0800000000',
        email: 'arin@example.com',
        address: 'กรุงเทพฯ',
        contact: 'ครอบครัว',
        passport: 'AA0000000',
      }),
      entry(3, id, {
        title: 'Recovery Codes',
        codes: 'MOON-4829-BLUE\nSTAR-0137-GOLD\nWAVE-8012-JADE',
        tags: 'สำรอง',
      }),
      entry(4, id, {
        title: 'Home Wi-Fi',
        ssid: 'iVualt Home',
        protocol: 'WPA2',
        pass: 'Prism!Ocean:84',
        ip: '192.168.1.1',
      }),
      entry(5, id, {
        title: 'Studio License',
        email: 'arin@example.com',
        license: 'DEMO-2026-0000',
        expiry: future(300),
      }),
    ],
  };
}

let record,
  session,
  pin = '',
  pinMode = true,
  working = false,
  ready = false,
  lastActive = Date.now();
let profile = '',
  category = 'all',
  selected = '',
  filters = {},
  sort = 'used',
  draft,
  values = [],
  generated = '',
  toastTimer,
  clipTimer,
  clipDisplay;
let epoch = 0,
  dialogVersion = 0;
const sheet = $('sheet'),
  viewer = $('viewer');
const pref = (k) => localStorage.getItem(db.prefix + k);
const remember = (k, v) => localStorage.setItem(db.prefix + k, v);
function toast(message, duration = 3300) {
  clearTimeout(toastTimer);
  clearInterval(clipDisplay);
  if ($('toast').showPopover) {
    $('toast').popover = 'manual';
    $('toast').hidePopover();
  }
  $('toast').textContent = message;
  $('toast').hidden = false;
  $('toast').showPopover?.();
  toastTimer = setTimeout(() => {
    $('toast').hidePopover?.();
    $('toast').hidden = true;
  }, duration);
}
function error(e) {
  if (e?.name === 'AbortError') return;
  toast(e?.name === 'OperationError' ? 'รหัสไม่ถูกต้องหรือไฟล์เสียหาย' : e.message || 'ดำเนินการไม่สำเร็จ', 5200);
}
async function copy(value) {
  const token = epoch;
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    return toast('คัดลอกไม่ได้ โปรดตรวจสิทธิ์คลิปบอร์ด');
  }
  if (!session || token !== epoch) {
    navigator.clipboard.writeText('').catch(() => {});
    return;
  }
  const seconds = session.data.settings.clipboard;
  clearTimeout(clipTimer);
  const until = Date.now() + seconds * 1000;
  const message = () => `คัดลอกแล้ว · ล้างใน ${Math.max(0, Math.ceil((until - Date.now()) / 1000))} วินาที`;
  toast(message(), seconds * 1000);
  clipDisplay = setInterval(() => ($('toast').textContent = message()), 500);
  clipTimer = setTimeout(async () => {
    clearInterval(clipDisplay);
    try {
      await navigator.clipboard.writeText('');
      toast('ล้างคลิปบอร์ดแล้ว');
    } catch {
      toast('ระบบไม่อนุญาตให้ล้างอัตโนมัติ โปรดคัดลอกข้อความอื่นทับ', 7000);
    }
  }, seconds * 1000);
}
function theme(mode) {
  document.documentElement.dataset.theme = mode;
  document
    .querySelectorAll('[data-action="theme"]')
    .forEach((b) => (b.innerHTML = icon(mode === 'light' ? 'moon' : 'sun')));
  document.querySelector('meta[name="theme-color"]').content = mode === 'light' ? '#f4f8fc' : '#0A0B0F';
}
function updateLock() {
  $('letters').hidden = pinMode;
  $('dots').hidden = $('keys').hidden = !pinMode;
  $('switchMode').textContent = pinMode ? 'ใช้รหัสผ่าน' : 'ใช้ PIN';
  $('prompt').textContent = pinMode ? 'กรอก PIN 6 หลักเพื่อเข้าใช้งาน' : 'กรอกรหัสผ่านเพื่อเข้าใช้งาน';
  $('hint').hidden = !ready || (!!record && !record.initial);
  $('quick').hidden = !record?.quick || !window.PublicKeyCredential || location.protocol !== 'https:';
  $('dots').innerHTML = Array.from(
    { length: 6 },
    (_, i) => `<i class="${i < pin.length ? 'lit' : ''}"></i>`,
  ).join('');
  feedback(pin.length);
}
function dismiss() {
  dialogVersion++;
  viewer.close();
  viewer.replaceChildren();
  sheet.close();
  sheet.replaceChildren();
  draft = null;
  generated = '';
}
function lock() {
  shield(false);
  epoch++;
  session = null;
  pin = '';
  $('password').value = '';
  $('search').value = '';
  profile = selected = '';
  filters = {};
  category = 'all';
  values = [];
  dismiss();
  $('vault').hidden = true;
  $('vault').className = '';
  for (const id of ['detail', 'list', 'side', 'chips', 'heading', 'kitInfo']) $(id).replaceChildren();
  $('locked').hidden = false;
  pinMode = record?.pin ?? true;
  updateLock();
}
function pendingFailures() {
  try {
    const pending = JSON.parse(pref('pending') || '[]');
    return Array.isArray(pending) ? pending.slice(-100) : [];
  } catch {
    return [];
  }
}
function log(vault, event, at = Date.now()) {
  vault.log.unshift({ at, event });
  vault.log.length = Math.min(500, vault.log.length);
}
function guard(s) {
  if (!s || session !== s) throw new DOMException('Locked', 'AbortError');
}
async function save(event, mutate, options = {}, key = session.key) {
  const s = session;
  guard(s);
  if (!event && s.saving) return;
  if (s.saving) throw Error('กำลังบันทึก กรุณาลองอีกครั้ง');
  s.saving = true;
  try {
    const data = structuredClone(s.data);
    mutate(data);
    if (event) log(data, event);
    record = await db.commit(record, key, data, options);
    guard(s);
    s.data = data;
    s.key = key;
  } finally {
    s.saving = false;
  }
}
function cooldown() {
  const remaining = Math.max(0, Math.ceil((Number(pref('until')) - Date.now()) / 1000));
  if (remaining) $('warning').textContent = `ลองอีกครั้งใน ${remaining} วินาที`;
  else if ($('warning').textContent.startsWith('ลองอีก')) $('warning').textContent = '';
  return remaining;
}
async function unlock(quick = false) {
  if (working || !ready || session || cooldown()) return;
  working = true;
  const token = epoch;
  const password = pinMode ? pin : $('password').value;
  pin = '';
  $('password').value = '';
  try {
    record = await db.read();
    let key, data;
    if (quick) {
      try {
        key = await security.quickKey(record.quick);
      } catch {
        updateLock();
        return toast('ใช้ Passkey ไม่ได้ กรุณากรอกรหัสหลัก');
      }
    } else key = await security.masterKey(password);
    if (!record && password === '789837') data = seed();
    else {
      try {
        data = await security.decrypt(key, record?.box);
      } catch {
        if (quick) return toast('กรุณาใช้รหัสหลัก');
        const failures = Number(pref('failed')) + 1;
        remember('failed', failures);
        if (record?.auditPublic) {
          const message = await security.sealFailure(record.auditPublic).catch(() => null);
          if (message) remember('pending', JSON.stringify([...pendingFailures(), message].slice(-100)));
        }
        if (failures % 5 === 0)
          remember('until', Date.now() + Math.min(1800000, 30000 * 2 ** (failures / 5 - 1)));
        updateLock();
        feedback(0, 'error');
        if (!cooldown()) $('warning').textContent = 'รหัสไม่ถูกต้อง';
        return;
      }
    }
    if (epoch !== token) return;
    const failures = Number(pref('failed'));
    let auditPublic = record?.auditPublic;
    if (!auditPublic || !data.auditPrivate) {
      const keys = await security.auditKeys();
      auditPublic = keys.publicKey;
      data.auditPrivate = keys.privateKey;
    }
    const times = failures ? await security.readFailures(data.auditPrivate, pendingFailures()) : [];
    if (failures > times.length) log(data, 'กรอกรหัสผิด ' + (failures - times.length) + ' ครั้งก่อนปลดล็อก');
    for (const at of times) log(data, 'กรอกรหัสผิด', at);
    if (epoch !== token) return;
    log(data, 'ปลดล็อกสำเร็จ');
    record = await db.commit(
      record,
      key,
      data,
      record ? { auditPublic } : { initial: true, pin: true, auditPublic },
    );
    remember('failed', 0);
    remember('until', 0);
    remember('pending', '[]');
    if (epoch !== token) return;
    $('warning').textContent = '';
    setMotion(data.settings.motion);
    feedback(6, 'open');
    if (document.documentElement.dataset.motion !== 'off')
      await new Promise((resolve) => setTimeout(resolve, 420));
    if (epoch !== token) return;
    session = { key, data };
    lastActive = Date.now();
    $('locked').hidden = true;
    $('vault').hidden = false;
    shield(document.hidden);
    render();
    const action = new URL(location.href).searchParams.get('action');
    if (action) history.replaceState(null, '', './');
    if (action === 'new') edit();
    if (action === 'search') $('search').focus();
  } catch (e) {
    error(e);
    updateLock();
  } finally {
    working = false;
  }
}
function digit(value) {
  if (working || !ready || cooldown() || !pinMode || session) return;
  $('warning').textContent = '';
  pin = value === 'clear' ? '' : value === 'erase' ? pin.slice(0, -1) : (pin + value).slice(0, 6);
  updateLock();
  if (pin.length === 6) unlock();
}

const current = () => session.data.items.find((i) => i.id === selected);
const owner = (i) => session.data.profiles.find((p) => p.id === i.profile);
const tags = (i) =>
  i.tags
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean);
const expiring = (i) => i.expiry && Date.parse(i.expiry) <= Date.now() + 90 * 86400000;
const validOTP = (i) => {
  try {
    security.parseOTP(i.otp);
    return true;
  } catch {
    return false;
  }
};
const riskNames = {
  weak: 'รหัสผ่านอ่อนแอ',
  reuse: 'ใช้รหัสผ่านซ้ำ',
  old: 'เก่ากว่า 180 วัน',
  missing: 'ยังไม่มี 2FA',
  soon: 'ใกล้หรือเลยวันหมดอายุ',
  otp: 'เปิด 2FA แล้ว',
};
function risks() {
  const counts = new Map();
  for (const i of session.data.items)
    if (!i.deleted && i.pass) counts.set(i.pass, (counts.get(i.pass) || 0) + 1);
  return {
    weak: (i) => i.pass && security.strength(i.pass).weak,
    reuse: (i) => counts.get(i.pass) > 1,
    old: (i) => i.pass && Date.now() - i.changed > 180 * 86400000,
    missing: (i) => i.type === 0 && !validOTP(i),
    soon: expiring,
    otp: validOTP,
  };
}
function fuzzy(i, q) {
  if (!q) return true;
  const haystack = [i.title, i.user, i.email, i.url, i.tags, i.note, i.ssid, i.thai, i.english]
    .join(' ')
    .toLowerCase();
  let pos = 0;
  for (const c of q.toLowerCase().replace(/\s/g, '')) {
    const index = haystack.indexOf(c, pos);
    if (index < 0) return false;
    pos = index + 1;
  }
  return true;
}
function scoped() {
  return session.data.items.filter((i) => !profile || i.profile === profile);
}
function matches() {
  const tests = risks();
  return scoped()
    .filter(
      (i) =>
        !!i.deleted === (category === 'trash') &&
        (category !== 'favorite' || i.favorite) &&
        (typeof category !== 'number' || category === i.type) &&
        (!filters.favorite || i.favorite) &&
        (!filters.risk || tests[filters.risk](i)) &&
        (!filters.otp || validOTP(i)) &&
        (!filters.soon || expiring(i)) &&
        (!filters.tag || tags(i).includes(filters.tag)) &&
        fuzzy(i, $('search').value.trim()),
    )
    .sort((a, b) => (sort === 'title' ? a.title.localeCompare(b.title, 'th') : b[sort] - a[sort]));
}
function sidebar() {
  const items = scoped(),
    active = items.filter((i) => !i.deleted);
  const nav = (key, name, image, n) =>
    btn(
      'category',
      icon(image) + esc(name) + `<small>${n}</small>`,
      key,
      category === key ? 'active' : '',
    );
  const p = session.data.profiles.find((p) => p.id === profile);
  $('side').innerHTML =
    `<div class="row"><div class="brand"><img src="./icon.svg" alt=""><strong>iVualt</strong></div>${ib('theme', pref('theme') === 'light' ? 'moon' : 'sun', 'สลับธีม')}</div>
 ${btn('profiles', `<span class="avatar" style="color:${color(p?.color)}">${esc(p?.symbol || '◎')}</span>${esc(p?.name || 'ทุกโปรไฟล์')} <small>⌄</small>`, '', 'profile')}
 <nav>${nav('all', 'ทุกรายการ', 'all', active.length)}${nav('favorite', 'รายการโปรด', 'star', active.filter((i) => i.favorite).length)}
 <h4>หมวดหมู่</h4>${types.map((type, k) => nav(k, type, symbols[k], active.filter((i) => i.type === k).length)).join('')}
 <hr>${nav('trash', 'ถังขยะ', 'trash', items.length - active.length)}
 ${btn('health', icon('shield') + 'ศูนย์ความปลอดภัย')}
 ${btn('audit', icon('log') + 'ประวัติกิจกรรม')}</nav>
 ${btn('settings', icon('settings') + 'ตั้งค่า', '', 'settings')}`;
}
function color(value) {
  return /^#[a-f0-9]{6}$/i.test(value) ? value : '#80caef';
}
function logo(i) {
  const apple = i.type === 0 && i.title.startsWith('Apple Account');
  return `<span class="logo t${i.type}">${apple ? '<svg viewBox="0 0 24 24" class="apple"><path d="M13 6Q13 2 17 1Q17 5 13 6M12 7C8 5 4 6 3 11C2 16 7 24 10 22Q12 21 14 22C17 24 20 19 21 16Q15 13 20 8Q17 5 12 7"/></svg>' : icon(symbols[i.type])}</span>`;
}
function render() {
  if (!session) return;
  sidebar();
  $('search').classList.toggle('filled', !!$('search').value);
  $('heading').textContent =
    types[category] || { all: 'ทุกรายการ', favorite: 'รายการโปรด', trash: 'ถังขยะ' }[category];
  const active = Object.values(filters).some(Boolean);
  $('chips').innerHTML =
    (active ? btn('reset', 'ล้างตัวกรอง ×') : '') +
    (category === 'trash' ? btn('empty', 'ล้างถังขยะ', '', 'danger') : '');
  const items = matches();
  if (!items.some((i) => i.id === selected)) selected = items[0]?.id || '';
  $('list').innerHTML =
    items
      .map((i) =>
        btn(
          'item',
          logo(i) +
            `<span><b>${esc(i.title)}</b><small>${esc(i.user || i.thai || i.bank || i.ssid || i.email || owner(i).name)}</small></span>${i.favorite ? '<em>★</em>' : ''}${expiring(i) ? '<em>!</em>' : ''}`,
          i.id,
          i.id === selected ? 'active' : '',
        ),
      )
      .join('') || '<p class="empty">ไม่พบรายการ</p>';
  detail();
}
function navigate(to = 'all') {
  category = to;
  filters = {};
  selected = '';
  $('search').value = '';
  $('vault').className = '';
  render();
}
function field(label, value, type = 'text') {
  if (!value) return '';
  const n = values.push(value) - 1;
  let show = esc(value);
  if (type === 'url') {
    try {
      const url = new URL(value);
      if (['https:', 'http:'].includes(url.protocol))
        show = `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${show} ↗</a>`;
    } catch {}
  }
  const secret = type === 'secret';
  if (secret) show = btn('reveal', '••••••••', n, 'hiddenValue mono', 'แสดงหรือซ่อน');
  return `<div class="field"><div><small>${esc(label)}</small><div class="value ${type === 'area' ? 'mono' : ''}">${show}</div></div>
 ${secret ? ib('large', 'expand', 'ขยาย', n) : ''}${ib('copy', 'copy', 'คัดลอก ' + label, n)}</div>`;
}
function meter(pass) {
  const s = security.strength(pass);
  return `<div class="meter ${s.weak ? 'weak' : ''}"><meter min="0" max="100" low="55" high="80" optimum="100" value="${s.weak ? Math.min(s.bits, 40) : s.bits}"></meter> ${s.label} · ≈ ${s.bits} bits</div>`;
}
function bankCard(i) {
  const num = (i.number || '').replace(/\D/g, '');
  const brand = /^4/.test(num)
    ? 'VISA'
    : /^(5[1-5]|2(?:2[2-9]|[3-6]\d|7[01]|720))/.test(num)
      ? 'Mastercard'
      : /^35/.test(num)
        ? 'JCB'
        : 'BANK';
  return `<div class="tilt bank"><button data-action="flip" aria-label="พลิกบัตร"><span class="plastic front"><b>${esc(i.title)}</b><i class="chip"></i>
 <span class="mono">${esc(num.replace(/(.{4})(?=.)/g, '$1 '))}</span><span class="row">${esc(i.holder)} <small>${i.expiry ? esc(i.expiry.slice(5, 7) + '/' + i.expiry.slice(2, 4)) : ''}</small><b>${brand}</b></span></span>
 <span class="plastic rear"><i></i><span class="mono">CVV · ${esc(i.cvv)}</span><span class="mono">ATM PIN · ${esc(i.atm)}</span></span></button></div>`;
}
function extra(i) {
  if (i.type === 2) return bankCard(i);
  if (i.type === 1)
    return `<div class="holo tilt"><small>บัตรประจำตัว · IDENTITY</small><h2>${esc(i.thai || i.title)}</h2>${esc(i.english)}<p class="mono">${esc(i.national)}</p></div>`;
  if (i.type === 4)
    return '<div class="qr"><canvas id="qr"></canvas><small id="qrText">สแกนเพื่อเชื่อมต่อ Wi-Fi</small></div>';
  return '';
}
function otpCard() {
  return `<div class="field otp tilt"><div><small>รหัสยืนยัน · 2FA</small><b id="code" class="mono">—</b></div><span id="ring"></span>${ib('copyOTP', 'copy', 'คัดลอก 2FA')}</div>`;
}
async function tick() {
  const el = $('code'),
    i = current();
  if (!el || !i?.otp) return;
  try {
    const { code, left, period } = await security.totp(i.otp);
    if (el !== $('code')) return;
    el.textContent = code;
    $('ring').style.setProperty('--percent', (left / period) * 360 + 'deg');
    $('ring').textContent = left;
  } catch {
    el.textContent = 'ตรวจสอบ 2FA';
  }
}
function detail() {
  const i = current();
  values = [];
  const back = ib('back', 'back', 'กลับ', '', 'compact');
  if (!i) {
    $('detail').innerHTML = back + '<p class="empty">เลือกรายการเพื่อดูรายละเอียด</p>';
    return;
  }
  const actions = i.deleted
    ? btn('restore', 'กู้คืน') + btn('destroy', 'ลบถาวร', '', 'danger')
    : ib('favorite', 'star', 'รายการโปรด', '', i.favorite ? 'gold' : '') +
      ib('edit', 'edit', 'แก้ไข') +
      ib('trash', 'trash', 'ย้ายไปถังขยะ');
  const history = i.history.length
    ? `<details><summary>ประวัติรหัสผ่าน (${i.history.length})</summary>${i.history.map((h, n) => field(date(h.at), h.value, 'secret') + (!i.deleted ? btn('recover', 'กู้คืนรหัสนี้', n) : '')).join('')}</details>`
    : '';
  $('detail').innerHTML =
    `<div class="toolbar">${back}<small>${esc(owner(i).name)}　/　${types[i.type]}</small>${actions}${ib('lock', 'lock', 'ล็อกคลัง', '', 'compact primary')}</div>
 <div class="content"><div class="hero tilt">${logo(i)}<div><h2>${esc(i.title)}</h2><small>${esc(i.tags || types[i.type])}</small></div></div>
 ${expiring(i) ? '<p class="gold">วันหมดอายุอยู่ในช่วง 90 วันข้างหน้าหรือผ่านแล้ว</p>' : ''}
 ${extra(i)}
 <div class="frost">${fields[i.type]
   .map(([k, l, t]) => {
     if (k === 'otp' && i.otp) return otpCard() + field('คีย์สำหรับ 2FA', i.otp, 'secret');
     if (k === 'codes' && i.codes)
       return (
         field('ทั้งหมด', i.codes, 'secret') +
         i.codes
           .split(/\r?\n/)
           .map((v, j) => field('บรรทัด ' + (j + 1), v, 'secret'))
           .join('')
       );
     return field(l, i[k], t) + (k === 'pass' && i.pass ? meter(i.pass) : '');
   })
   .join(
     '',
   )}${i.fields.map((f) => field(f.name, f.value, f.kind)).join('')}${field('หมายเหตุ', i.note)}</div>
 <div class="gallery">${i.images.map((src, j) => btn('image', photo(src), j)).join('')}</div>
 ${history}<small>แก้ไขล่าสุด · ${date(i.updated)}</small></div>`;
  if (i.type === 4) {
    try {
      security.wifiQR($('qr'), i.ssid || '', i.pass || '', i.protocol);
    } catch (e) {
      $('qrText').textContent = e.message;
      $('qr').hidden = true;
    }
  }
  tick();
}
function photo(src) {
  return /^data:image\/jpeg;base64,[\w+/=]+$/.test(src)
    ? `<img alt="ไฟล์แนบ" src="${src}">`
    : 'รูปไม่ถูกต้อง';
}
function openSheet(title, html, submit, ok = 'บันทึก', el = sheet) {
  dialogVersion++;
  el.innerHTML = `<form autocomplete="off"><div class="row"><h2>${esc(title)}</h2>${ib('close', 'close', 'ปิด')}</div>${html}${submit ? `<button class="primary submit">${ok}</button>` : ''}</form>`;
  const form = el.querySelector('form');
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!submit || form.ariaBusy === 'true') return;
    form.ariaBusy = 'true';
    try {
      await submit();
    } catch (err) {
      error(err);
    } finally {
      form.ariaBusy = 'false';
    }
  };
  if (!el.open) el.showModal();
  el.scrollTop = 0;
}
function filterSheet() {
  const available = [...new Set(scoped().flatMap(tags))];
  openSheet(
    'ค้นหาและจัดเรียง',
    select(
      'order',
      'เรียงตาม',
      [
        ['used', 'ใช้งานล่าสุด'],
        ['updated', 'แก้ไขล่าสุด'],
        ['title', 'ชื่อ ก–ฮ / A–Z'],
      ],
      sort,
    ) +
      select('tag', 'แท็ก', [['', 'ทั้งหมด'], ...available.map((t) => [t, t])], filters.tag) +
      select('risk', 'สถานะความปลอดภัย', [['', 'ทั้งหมด'], ...Object.entries(riskNames)], filters.risk) +
      check('fav', 'รายการโปรด', filters.favorite) +
      check('soon', 'ใกล้หมดอายุ', filters.soon) +
      check('withOTP', 'มี 2FA', filters.otp),
    () => {
      sort = $('order').value;
      filters = {
        tag: $('tag').value,
        risk: $('risk').value,
        favorite: $('fav').checked,
        soon: $('soon').checked,
        otp: $('withOTP').checked,
      };
      dismiss();
      render();
    },
    'แสดงรายการ',
  );
}
function health() {
  const all = scoped().filter((i) => !i.deleted),
    tests = risks();
  const issues = all.filter((i) => Object.keys(tests).some((k) => k !== 'otp' && tests[k](i)));
  const score = all.length ? Math.round(100 * (1 - issues.length / all.length)) : 100;
  openSheet(
    'ศูนย์ความปลอดภัย',
    `<div class="holo tilt"><small>คะแนนคลัง · ${all.length} รายการ</small><h1>${score} / 100</h1>${issues.length} รายการที่ควรตรวจสอบ</div><div class="kpis">${Object.entries(
      tests,
    )
      .map(([k, test]) => btn('risk', `<b>${all.filter(test).length}</b>${riskNames[k]}`, k, 'tilt'))
      .join('')}</div>`,
  );
}

function protectedAction() {
  if (!record.initial) return true;
  changeMaster();
  return false;
}
function profiles() {
  openSheet(
    'โปรไฟล์',
    btn('profile', '◎　ทุกโปรไฟล์', '', 'wide') +
      session.data.profiles
        .map(
          (p) =>
            `<div class="row">${btn('profile', `<span style="color:${color(p.color)}">${esc(p.symbol)}</span> ${esc(p.name)}`, p.id, 'wide')}${ib('profileEdit', 'edit', 'แก้ไขโปรไฟล์', p.id)}${ib('profileRemove', 'trash', 'ลบโปรไฟล์', p.id)}</div>`,
        )
        .join('') +
      btn('profileEdit', '＋ สร้างโปรไฟล์', '', 'primary wide'),
  );
}
function profileEdit(id) {
  if (!protectedAction()) return;
  const p = session.data.profiles.find((p) => p.id === id) || {
    id: uid(),
    color: '#80caef',
    symbol: '✦',
  };
  openSheet(
    'จัดการโปรไฟล์',
    input('pName', 'ชื่อ', p.name, 'text', 'required maxlength="60"') +
      input('pColor', 'สี', color(p.color), 'color') +
      input('pSymbol', 'ไอคอน / อีโมจิ', p.symbol, 'text', 'required maxlength="8"'),
    async () => {
      const next = {
        ...p,
        name: $('pName').value.trim(),
        color: $('pColor').value,
        symbol: $('pSymbol').value,
      };
      if (!next.name) throw Error('กรุณากรอกชื่อ');
      await save('บันทึกโปรไฟล์', (v) => {
        const existing = v.profiles.find((o) => o.id === p.id);
        if (existing) Object.assign(existing, next);
        else v.profiles.push(next);
      });
      dismiss();
      profile = next.id;
      navigate();
    },
  );
}
function changePassword(item, value) {
  if (item.pass === value) return;
  if (item.pass) item.history.unshift({ value: item.pass, at: Date.now() });
  item.pass = value;
  item.changed = Date.now();
}
function edit(item) {
  if (!protectedAction()) return;
  const isNew = !item;
  draft = structuredClone(
    item || entry(typeof category === 'number' ? category : 0, profile || session.data.profiles[0].id),
  );
  openSheet(
    isNew ? 'เพิ่มรายการ' : 'แก้ไขรายการ',
    select(
      'kind',
      'ประเภท',
      types.map((t, k) => [k, t]),
      draft.type,
    ) +
      select(
        'owner',
        'โปรไฟล์',
        session.data.profiles.map((p) => [p.id, p.name]),
        draft.profile,
      ) +
      input('title', 'ชื่อรายการ', draft.title, 'text', 'required') +
      '<div id="specific"></div>' +
      input('tags', 'แท็ก · คั่นด้วยจุลภาค', draft.tags) +
      `<label>หมายเหตุ<textarea id="note">${esc(draft.note)}</textarea></label>` +
      check('favorite', 'รายการโปรด', draft.favorite) +
      '<div id="custom"></div>' +
      btn('addField', '＋ เพิ่มฟิลด์') +
      '<label>แนบรูปภาพ<input type="file" multiple accept="image/*" id="files"></label><div class="gallery" id="images"></div>',
    async () => {
      const item = structuredClone(draft);
      item.title = $('title').value.trim();
      if ($('files').disabled) throw Error('กำลังบีบอัดภาพ');
      if (!item.title) throw Error('กรุณากรอกชื่อรายการ');
      item.profile = $('owner').value;
      item.tags = $('tags').value;
      item.note = $('note').value;
      item.favorite = $('favorite').checked;
      item.updated = Date.now();
      for (const [name] of fields[item.type]) {
        const value = $('f-' + name).value;
        if (name === 'otp' && value) security.parseOTP(value);
        if (name === 'pass') changePassword(item, value);
        else item[name] = value;
      }
      item.fields = Array.from($('custom').children, (row) => {
        const [name, kind, value] = row.querySelectorAll('input,select');
        return { name: name.value, kind: kind.value, value: value.value };
      });
      await save(isNew ? 'เพิ่มรายการ' : 'แก้ไขรายการ', (v) => {
        if (isNew) v.items.unshift(item);
        else v.items[v.items.findIndex((i) => i.id === item.id)] = item;
      });
      dismiss();
      selected = item.id;
      if (profile) profile = item.profile;
      category = 'all';
      filters = {};
      $('search').value = '';
      render();
      $('vault').className = 'reading';
    },
  );
  $('kind').disabled = !isNew;
  $('kind').onchange = () => {
    draft.type = Number($('kind').value);
    specific();
  };
  specific();
  draft.fields.forEach(custom);
  images();
  $('files').onchange = async (e) => {
    const d = draft,
      submit = sheet.querySelector('.submit'),
      picker = e.target;
    submit.disabled = picker.disabled = true;
    try {
      for (const file of Array.from(picker.files)) {
        const photo = await db.compress(file);
        if (draft !== d) return;
        d.images.push(photo);
        images();
      }
    } catch (err) {
      error(err);
    } finally {
      submit.disabled = picker.disabled = false;
      picker.value = '';
    }
  };
}
function specific() {
  $('specific').innerHTML = fields[draft.type]
    .map(([key, label, type]) => {
      const id = 'f-' + key,
        v = draft[key] || '';
      if (type === 'area')
        return `<label>${label}<textarea id="${id}" class="mono">${esc(v)}</textarea></label>`;
      if (type === 'protocol')
        return select(
          id,
          label,
          [
            ['WPA2', 'WPA2'],
            ['WPA3', 'WPA3'],
          ],
          v,
        );
      const html = input(
        id,
        label,
        v,
        type === 'secret' ? 'password' : type || 'text',
        key === 'ssid' ? 'required' : '',
      );
      return (
        html +
        (type === 'secret' ? btn('showInput', 'แสดง / ซ่อน', id) : '') +
        (key === 'pass' ? btn('generator', 'สุ่มรหัสผ่าน') + '<div id="strength"></div>' : '')
      );
    })
    .join('');
  if ($('f-pass')) {
    const el = $('f-pass');
    el.oninput = () => ($('strength').innerHTML = el.value ? meter(el.value) : '');
    el.oninput();
  }
}
function custom(f = {}) {
  const row = document.createElement('fieldset');
  const kinds = [
    ['text', 'ข้อความ'],
    ['secret', 'ข้อความลับ'],
    ['date', 'วันที่'],
    ['url', 'URL'],
  ];
  row.innerHTML = `<input aria-label="ชื่อฟิลด์" required value="${esc(f.name)}"><select aria-label="ชนิดฟิลด์">${options(kinds, f.kind)}</select><input aria-label="ข้อมูล" value="${esc(f.value)}">${ib('removeField', 'trash', 'ลบฟิลด์')}`;
  const select = row.children[1];
  select.onchange = () => (row.children[2].type = select.value === 'secret' ? 'password' : select.value);
  select.onchange();
  $('custom').append(row);
}
function images() {
  $('images').innerHTML = draft.images
    .map((src, j) => `<span>${photo(src)}${ib('removeImage', 'trash', 'นำออก', j)}</span>`)
    .join('');
}
function generator() {
  openSheet(
    'สร้างรหัสผ่าน',
    select(
      'method',
      'รูปแบบ',
      [
        ['random', 'สุ่มตัวอักษร'],
        ['phrase', 'Passphrase · 8 คำประสม'],
      ],
      'random',
    ) +
      '<div id="randomSettings">' +
      input('length', 'ความยาว', 20, 'range', 'min="8" max="64"') +
      check('clear', 'ตัด O0l1I ออก', true) +
      '</div><p id="generated" class="mono"></p><p id="bits"></p>' +
      btn('generate', 'สุ่มใหม่') +
      btn('copyGenerated', 'คัดลอก'),
    () => {
      $('f-pass').value = generated;
      $('f-pass').oninput();
      closeViewer();
    },
    'ใช้รหัสนี้',
    viewer,
  );
  for (const id of ['length', 'method', 'clear']) $(id).oninput = generate;
  generate();
}
function generate() {
  const phrase = $('method').value === 'phrase';
  $('randomSettings').hidden = phrase;
  const result = security.generate(phrase, +$('length').value, $('clear').checked);
  generated = result.value;
  $('generated').textContent = generated;
  $('bits').textContent = `${generated.length} ตัว · Entropy ${result.bits.toFixed(1)} bits`;
}
function closeViewer() {
  viewer.close();
  viewer.replaceChildren();
  generated = '';
}
function large(value) {
  openSheet(
    'แสดงตัวใหญ่',
    '<div class="large mono">' +
      Array.from(
        value,
        (c, j) =>
          `<span class="${/\d/.test(c) ? 'blue' : /[a-z]/i.test(c) ? '' : 'gold'}">${esc(c)}<small>${j + 1}</small></span>`,
      ).join('') +
      '</div>',
    null,
    '',
    viewer,
  );
}
function settings() {
  const s = session.data.settings;
  openSheet(
    'ตั้งค่าคลัง',
    btn('master', 'เปลี่ยน PIN / รหัสผ่านหลัก', '', 'wide') +
      btn('bio', record.quick ? 'ปิดการปลดล็อกด่วน' : 'ตั้งค่า Face ID / Touch ID ผ่าน Passkey', '', 'wide') +
      select(
        'minutes',
        'ล็อกอัตโนมัติ',
        [1, 5, 15, 30, 0].map((n) => [n, n ? n + ' นาที' : 'ปิด']),
        s.minutes,
      ) +
      check('privacy', 'เบลอเมื่อสลับแอป', s.privacy) +
      select(
        'clipboard',
        'พยายามล้างคลิปบอร์ดหลังคัดลอก',
        [15, 30, 60].map((n) => [n, n + ' วินาที']),
        s.clipboard,
      ) +
      '<small>Safari อาจปฏิเสธการล้างอัตโนมัติ หรืออาจล้างข้อความอื่นที่คัดลอกภายหลัง</small>' +
      btn('clearClip', 'ล้างคลิปบอร์ดทันที', '', 'wide') +
      select(
        'motion',
        'การเคลื่อนไหว',
        [
          ['full', '3D เต็มรูปแบบ'],
          ['soft', 'นุ่มนวล'],
          ['off', 'ปิดแอนิเมชัน'],
        ],
        s.motion,
      ) +
      '<hr><small id="usage">กำลังคำนวณพื้นที่</small>' +
      btn('export', 'ส่งออกไฟล์สำรองเข้ารหัส', '', 'wide') +
      btn('import', 'นำเข้าข้อมูล', '', 'wide') +
      btn('print', 'พิมพ์ Emergency Recovery Kit', '', 'wide'),
    async () => {
      const settings = {
        minutes: +$('minutes').value,
        clipboard: +$('clipboard').value,
        privacy: $('privacy').checked,
        motion: $('motion').value,
      };
      await save('ปรับการตั้งค่า', (v) => (v.settings = settings));
      remember('motion', settings.motion);
      setMotion(settings.motion);
      dismiss();
      toast('บันทึกแล้ว');
    },
  );
  const label = $('usage');
  db.usage()
    .then((t) => (label.textContent = 'พื้นที่เว็บไซต์ · ' + t))
    .catch(() => (label.textContent = 'ตรวจพื้นที่ไม่ได้'));
}
function changeMaster() {
  const s = session;
  openSheet(
    'เปลี่ยนรหัสหลัก',
    (record.initial ? '<p>กรุณาเปลี่ยนรหัสเริ่มต้น 789837 ก่อนเก็บข้อมูลจริง</p>' : '') +
      input('old', 'รหัสปัจจุบัน', '', 'password', 'required') +
      input('next', 'PIN ใหม่ 6 หลัก หรือรหัสผ่าน 12 ตัวขึ้นไป', '', 'password', 'required maxlength="1024"') +
      input('again', 'ยืนยันรหัสใหม่', '', 'password', 'required') +
      '<small>แนะนำรหัสผ่านยาวที่ไม่ซ้ำ รหัส PIN เดาง่ายกว่า เมื่อเปลี่ยนจะต้องตั้งค่า Passkey ใหม่ ไฟล์สำรองเดิมยังคงใช้รหัสเดิม</small>',
    async () => {
      const value = $('next').value,
        old = $('old').value,
        mode = /^\d{6}$/.test(value);
      if (
        value === $('again').value &&
        value !== old &&
        value !== '789837' &&
        (mode || value.trim().length >= 12)
      ) {
        const version = dialogVersion;
        await security.decrypt(await security.masterKey(old), record.box);
        const key = await security.masterKey(value);
        guard(s);
        if (version !== dialogVersion) return;
        await save('เปลี่ยนรหัสหลัก', () => {}, { pin: mode, initial: false, quick: null }, key);
        dismiss();
        render();
        toast('เปลี่ยนรหัสหลักแล้ว');
      } else throw Error('ตรวจสอบความยาวและการยืนยันรหัสใหม่ ห้ามซ้ำรหัสเดิมหรือรหัสเริ่มต้น');
    },
  );
}
async function biometric() {
  if (!protectedAction()) return;
  if (record.quick) {
    await save('ปิด Passkey', () => {}, { quick: null });
    dismiss();
    return toast('ปิดการปลดล็อกด่วนแล้ว');
  }
  const s = session;
  openSheet(
    'ปลดล็อกด่วน',
    '<p>ต้องใช้ HTTPS และอุปกรณ์ที่รองรับ WebAuthn PRF ระบบอาจใช้รหัสเครื่องแทนชีวมิติ กรุณาเก็บรหัสหลักไว้เสมอ</p>' +
      input('confirmKey', 'รหัสหลัก', '', 'password', 'required'),
    async () => {
      const version = dialogVersion,
        password = $('confirmKey').value;
      await security.decrypt(await security.masterKey(password), record.box);
      guard(s);
      if (version !== dialogVersion) return;
      const quick = await security.enroll(password);
      guard(s);
      if (version !== dialogVersion) return;
      await save('เปิด Passkey', () => {}, { quick });
      dismiss();
      toast('เปิดการปลดล็อกด่วนแล้ว');
    },
    'ตั้งค่า Passkey',
  );
}
function importSheet() {
  if (!protectedAction()) return;
  const s = session;
  openSheet(
    'นำเข้าข้อมูล',
    '<p>CSV เป็นข้อความที่ไม่ได้เข้ารหัส โปรดลบไฟล์หลังนำเข้า</p><label>ไฟล์ .ivualt.json หรือ CSV<input id="source" type="file" accept=".csv,.json" required></label>' +
      input('backupKey', 'รหัสของไฟล์สำรอง (เว้นว่างสำหรับ CSV)', '', 'password') +
      select(
        'policy',
        'วิธีนำเข้า',
        [
          ['merge', 'ผสาน · เก็บทั้งสองหากข้อมูลต่างกัน'],
          ['replace', 'แทนที่คลังและถังขยะทั้งหมด'],
        ],
        'merge',
      ) +
      '<small>ไฟล์ CSV จะนำเข้าเป็นรายการรหัสผ่าน ใช้รหัสหลักปัจจุบันของเครื่องนี้หลังนำเข้า</small>',
    async () => {
      const file = $('source').files[0],
        replace = $('policy').value === 'replace',
        version = dialogVersion;
      let incoming;
      if (/\.csv$/i.test(file.name)) {
        const rows = db.csv(await file.text());
        const id = profile || s.data.profiles[0].id;
        incoming = {
          profiles: replace ? s.data.profiles.filter((p) => p.id === id) : [],
          items: rows.map((r) => entry(0, id, r)),
          log: [],
          settings: s.data.settings,
        };
      } else incoming = await db.backupData(file, await security.masterKey($('backupKey').value));
      guard(s);
      if (
        version !== dialogVersion ||
        !confirm(`นำเข้า ${incoming.items.length} รายการ${replace ? ' และลบข้อมูลเดิมทั้งหมดอย่างถาวร' : ''}?`)
      )
        return;
      await save('นำเข้าข้อมูล', (v) => {
        if (replace) {
          v.items = incoming.items;
          v.profiles = incoming.profiles;
          v.log = incoming.log;
        } else db.merge(v, incoming);
      });
      dismiss();
      profile = '';
      navigate();
      toast('นำเข้าข้อมูลแล้ว');
    },
    'ตรวจสอบและนำเข้า',
  );
}

async function act(button) {
  const { action, value } = button.dataset;
  if (action === 'theme') {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    remember('theme', next);
    theme(next);
    return;
  }
  if (!session) {
    if (action === 'digit') digit(value);
    if (action === 'biometric') await unlock(true);
    if (action === 'mode' && !working) {
      pinMode = !pinMode;
      pin = '';
      $('password').value = '';
      updateLock();
      if (!pinMode) $('password').focus();
    }
    return;
  }
  const s = session,
    i = current();
  if (['settings', 'health', 'audit', 'profiles'].includes(action))
    $('vault').classList.remove('drawer');
  const modify = async (event, fn) => {
    await save(event, (v) => fn(v.items.find((a) => a.id === i.id)));
    render();
  };
  switch (action) {
    case 'lock':
      lock();
      break;
    case 'close':
      viewer.open ? closeViewer() : dismiss();
      break;
    case 'menu':
      $('vault').classList.toggle('drawer');
      break;
    case 'back':
      $('vault').classList.remove('reading');
      break;
    case 'category':
      navigate(/^\d$/.test(value) ? +value : value);
      break;
    case 'item':
      selected = value;
      detail();
      $('detail').scrollTop = 0;
      $('vault').className = 'reading';
      $('list')
        .querySelectorAll('button')
        .forEach((b) => b.classList.toggle('active', b === button));
      await save('', (v) => (v.items.find((a) => a.id === value).used = Date.now()));
      if (sort === 'used' && selected === value && button.isConnected) $('list').prepend(button);
      break;
    case 'filter':
      filterSheet();
      break;
    case 'reset':
      filters = {};
      render();
      break;
    case 'profiles':
      profiles();
      break;
    case 'profile':
      profile = value;
      dismiss();
      navigate();
      break;
    case 'profileEdit':
      profileEdit(value);
      break;
    case 'profileRemove':
      if (s.data.profiles.length === 1) return toast('ต้องมีอย่างน้อยหนึ่งโปรไฟล์');
      if (s.data.items.some((a) => a.profile === value))
        return toast('ย้ายรายการออกและตรวจถังขยะก่อนลบโปรไฟล์');
      if (confirm('ลบโปรไฟล์ว่างนี้?')) {
        await save('ลบโปรไฟล์', (v) => (v.profiles = v.profiles.filter((p) => p.id !== value)));
        dismiss();
        profile = '';
        navigate();
      }
      break;
    case 'new':
      edit();
      break;
    case 'edit':
      edit(i);
      break;
    case 'favorite':
      await modify('เปลี่ยนรายการโปรด', (a) => (a.favorite = !a.favorite));
      break;
    case 'trash':
      await modify('ย้ายรายการไปถังขยะ', (a) => (a.deleted = Date.now()));
      $('vault').className = '';
      break;
    case 'restore':
      await modify('กู้คืนรายการ', (a) => delete a.deleted);
      $('vault').className = '';
      break;
    case 'destroy':
      if (confirm('ลบรายการนี้ถาวร?')) {
        await save('ลบรายการถาวร', (v) => (v.items = v.items.filter((a) => a.id !== i.id)));
        render();
        $('vault').className = '';
      }
      break;
    case 'empty':
      if (confirm('ลบถาวรทุกรายการในถังขยะของโปรไฟล์ที่เลือก รวมถึงรายการที่ถูกกรองออก?')) {
        await save(
          'ล้างถังขยะ',
          (v) => (v.items = v.items.filter((a) => !a.deleted || (profile && a.profile !== profile))),
        );
        render();
      }
      break;
    case 'addField':
      custom();
      break;
    case 'removeField':
      button.closest('fieldset').remove();
      break;
    case 'removeImage':
      draft.images.splice(+value, 1);
      images();
      break;
    case 'image':
      openSheet(
        'รูปแนบ',
        input('zoom', 'ขยาย', 100, 'range', 'min="100" max="400"') +
          `<div class="lightbox">${photo(i.images[value])}</div>`,
        null,
        '',
        viewer,
      );
      $('zoom').oninput = () => (viewer.querySelector('img').style.width = $('zoom').value + '%');
      break;
    case 'recover':
      if (!protectedAction()) break;
      if (confirm('กู้คืนรหัสผ่านนี้ในคลัง? คุณต้องเปลี่ยนที่ผู้ให้บริการด้วยตนเอง')) {
        await modify('กู้คืนรหัสผ่านเก่า', (a) => {
          changePassword(a, a.history[value].value);
          a.updated = Date.now();
        });
      }
      break;
    case 'flip':
      button.classList.toggle('flipped');
      break;
    case 'showInput':
      $(value).type = $(value).type === 'password' ? 'text' : 'password';
      break;
    case 'reveal': {
      const revealed = button.classList.toggle('revealed');
      button.textContent = revealed ? values[value] : '••••••••';
      if (document.documentElement.dataset.motion !== 'off')
        button.animate(
          [
            { transform: 'perspective(480px) rotateX(-90deg)' },
            { transform: 'perspective(480px) rotateX(0)' },
          ],
          { duration: 320 },
        );
      break;
    }
    case 'copy':
      await copy(values[value]);
      break;
    case 'copyOTP':
      if (validOTP(i) && /^\d{6,8}$/.test($('code').textContent)) await copy($('code').textContent);
      break;
    case 'large':
      large(values[value]);
      break;
    case 'generator':
      generator();
      break;
    case 'generate':
      generate();
      break;
    case 'copyGenerated':
      await copy(generated);
      break;
    case 'health':
      health();
      break;
    case 'risk':
      dismiss();
      navigate();
      filters.risk = value;
      render();
      break;
    case 'audit':
      openSheet(
        'ประวัติกิจกรรม',
        s.data.log.map((a) => `<p>${esc(a.event)}<small>${date(a.at)}</small></p>`).join(''),
      );
      break;
    case 'settings':
      settings();
      break;
    case 'master':
      changeMaster();
      break;
    case 'bio':
      await biometric();
      break;
    case 'clearClip':
      await navigator.clipboard.writeText('');
      clearTimeout(clipTimer);
      toast('ล้างแล้ว');
      break;
    case 'export':
      if (!protectedAction()) break;
      await save('ส่งออกไฟล์สำรอง', () => {});
      db.download(record.box);
      break;
    case 'import':
      importSheet();
      break;
    case 'print':
      $('kitInfo').textContent = `วันที่ ${date(Date.now())} · ${location.origin}${location.pathname}`;
      dismiss();
      window.print();
      break;
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-action]');
  if (button) act(button).catch(error);
});
for (const el of [sheet, viewer])
  el.oncancel = (e) => {
    e.preventDefault();
    viewer.open ? closeViewer() : dismiss();
  };
$('keys').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'clear', 0, 'erase']
  .map((v) =>
    btn(
      'digit',
      v === 'clear' ? 'ล้าง' : v === 'erase' ? icon('erase') : v,
      v,
      typeof v === 'string' ? 'utility' : '',
      v === 'erase' ? 'ลบหนึ่งหลัก' : '',
    ),
  )
  .join('');
$('unlock').onsubmit = (e) => {
  e.preventDefault();
  if (!pinMode) unlock();
};
$('search').oninput = () => {
  $('search').classList.toggle('filled', !!$('search').value);
  render();
};
$('lockIcon').innerHTML = icon('lock');
$('secure').innerHTML = icon('shield') + ' AES-256-GCM';
$('magnifier').innerHTML = icon('search');
for (const name of ['lock', 'menu', 'filter'])
  document.querySelector(`[data-action="${name}"]`).innerHTML = icon(name);
function checkIdle() {
  if (session?.data.settings.minutes && Date.now() - lastActive >= session.data.settings.minutes * 60000)
    lock();
}
for (const event of ['pointerdown', 'keydown', 'scroll', 'input'])
  document.addEventListener(
    event,
    () => {
      checkIdle();
      lastActive = Date.now();
    },
    { capture: true, passive: true },
  );
document.addEventListener('keydown', (e) => {
  if (!session) {
    if (pinMode && !e.metaKey && !e.ctrlKey && /^(?:\d|Backspace|Escape)$/.test(e.key)) {
      e.preventDefault();
      digit(e.key === 'Backspace' ? 'erase' : e.key === 'Escape' ? 'clear' : e.key);
    }
    return;
  }
  if (e.key === 'Escape' && !sheet.open && !viewer.open) $('vault').className = '';
  if (!e.metaKey && !e.ctrlKey) return;
  const k = e.key.toLowerCase();
  if (!['k', 'n', 'l'].includes(k)) return;
  e.preventDefault();
  if (k === 'l') lock();
  else if (!sheet.open && !viewer.open) {
    if (k === 'n') edit();
    else {
      $('vault').className = '';
      $('search').focus();
    }
  }
});
function shield(on) {
  const blur = !!(session?.data.settings.privacy && on);
  $('shield').hidden = !blur;
  document.body.classList.toggle('blur', blur);
}
document.addEventListener('visibilitychange', () => {
  checkIdle();
  shield(document.hidden);
});
window.addEventListener('blur', () => shield(true));
window.addEventListener('focus', () => {
  checkIdle();
  shield(false);
});
window.addEventListener('pagehide', lock);
setInterval(() => {
  if (session) {
    checkIdle();
    if (session && !document.hidden) tick();
  } else cooldown();
}, 1000);
async function init() {
  if (!crypto.subtle || !crypto.randomUUID) throw Error('กรุณาเปิดผ่าน HTTPS บนเบราว์เซอร์รุ่นใหม่');
  theme(pref('theme') || 'dark');
  setMotion(pref('motion') || 'full');
  record = await db.connect();
  ready = true;
  lock();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register('./sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(() => ($('connection').textContent = 'พร้อมใช้ออฟไลน์'))
      .catch(() => ($('connection').textContent = 'ออฟไลน์ยังไม่พร้อม'));
  }
}
init().catch((e) => ($('warning').textContent = e.message));
