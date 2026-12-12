const cube = document.getElementById('cube');
const stage = document.getElementById('stage');
const sky = document.getElementById('sky');
const context = sky.getContext('2d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
let motion = 'full',
  frame,
  previous = 0,
  time = 0;
let x = -22,
  y = 38,
  vx = 0,
  vy = 0,
  drag = null;
const stars = Array.from({ length: 105 }, () => ({
  x: Math.random(),
  y: Math.random(),
  z: Math.random(),
  gold: Math.random() < 0.22,
}));
for (const [i, orientation] of [
  'rotateY(0deg)',
  'rotateY(90deg)',
  'rotateY(180deg)',
  'rotateY(270deg)',
  'rotateX(90deg)',
  'rotateX(-90deg)',
].entries()) {
  const face = document.createElement('div');
  face.className = 'face';
  face.style.setProperty('--face', orientation);
  face.innerHTML = `<svg viewBox="0 0 300 300" style="transform:rotate(${(i % 4) * 90}deg)"><use href="#fracture"/></svg><i></i>`;
  cube.append(face);
}
function draw() {
  const w = sky.width,
    h = sky.height;
  context.clearRect(0, 0, w, h);
  for (const p of stars) {
    const depth = 0.3 + p.z,
      px = (p.x * w + Math.sin(time * 0.0003 + p.y * 7) * depth * 9 + w) % w;
    const py = (p.y * h - ((time * 0.004 * depth) % h) + h) % h;
    context.fillStyle = p.gold ? '#ffc67a' : '#8acaff';
    context.globalAlpha = 0.12 + p.z * 0.45;
    context.beginPath();
    context.arc(px, py, depth * 1.25, 0, Math.PI * 2);
    context.fill();
    if (p.z > 0.94) {
      context.fillRect(px - 5, py - 0.4, 10, 0.8);
      context.fillRect(px - 0.4, py - 5, 0.8, 10);
    }
  }
}
function paint() {
  const lift = Math.sin(time * 0.0013) * 9;
  cube.style.setProperty(
    '--rotation',
    `translateY(${lift}px) rotateX(${x}deg) rotateY(${y + Math.sin(time * 0.00048) * 9}deg)`,
  );
}
function animate(now) {
  if (document.hidden || root.dataset.motion === 'off') return;
  const elapsed = Math.min(40, now - previous);
  previous = now;
  const dt = elapsed * (root.dataset.motion === 'soft' ? 0.38 : 1);
  time += dt;
  if (!stage.closest('[hidden]') && !stage.classList.contains('shatter')) {
    if (!drag) {
      x += vx * dt;
      y += vy * dt;
      vx *= Math.pow(0.94, dt / 16);
      vy *= Math.pow(0.94, dt / 16);
    }
    paint();
  }
  if (Math.floor(time / 42) !== Math.floor((time - dt) / 42)) draw();
  frame = requestAnimationFrame(animate);
}
function restart() {
  cancelAnimationFrame(frame);
  root.dataset.motion = reduce.matches ? 'off' : motion;
  paint();
  draw();
  if (!document.hidden && root.dataset.motion !== 'off') frame = requestAnimationFrame(animate);
}
export function setMotion(mode) {
  motion = mode;
  restart();
}
reduce.addEventListener('change', restart);
document.addEventListener('visibilitychange', restart);
function resize() {
  sky.width = innerWidth;
  sky.height = innerHeight;
  draw();
}
window.addEventListener('resize', resize);
resize();
restart();
stage.onpointerdown = (e) => {
  stage.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, at: e.timeStamp };
  vx = vy = 0;
};
stage.onpointermove = (e) => {
  if (!drag) return;
  const a = (drag.y - e.clientY) * 0.55,
    b = (e.clientX - drag.x) * 0.55;
  x += a;
  y += b;
  const dt = Math.max(e.timeStamp - drag.at, 14);
  vx = a / dt;
  vy = b / dt;
  drag = { x: e.clientX, y: e.clientY, at: e.timeStamp };
  paint();
};
stage.onlostpointercapture = () => {
  drag = null;
};
export function feedback(count, state = '') {
  stage.style.setProperty('--power', count / 6);
  stage.classList.toggle('shatter', state === 'open');
  if (root.dataset.motion === 'off') return;
  if (state === 'error') {
    stage.animate(
      [0, 1, -1, 1, -1, 0].map((n) => ({
        transform: `translateX(${n * 14}px) rotateZ(${n * 4}deg)`,
        filter: n ? 'drop-shadow(0 0 26px red)' : 'none',
      })),
      { duration: 430 },
    );
  } else if (count) vy = 0.075;
}
let target;
function resetTilt() {
  if (target) {
    target.style.transform = '';
    target.style.removeProperty('--shine');
    target = null;
  }
}
document.addEventListener('pointermove', (e) => {
  const card = e.target.closest?.('.tilt');
  if (card !== target) resetTilt();
  if (!card || root.dataset.motion === 'off') return;
  target = card;
  const r = card.getBoundingClientRect(),
    u = (e.clientX - r.left) / r.width,
    v = (e.clientY - r.top) / r.height;
  const range = root.dataset.motion === 'soft' ? 3 : 10;
  card.style.transform = `perspective(950px) rotateX(${(0.5 - v) * range}deg) rotateY(${(u - 0.5) * range}deg)`;
  card.style.setProperty(
    '--shine',
    `radial-gradient(circle at ${u * 100}% ${v * 100}%,#b8dcff36,transparent 58%)`,
  );
});
document.addEventListener('pointerup', resetTilt);
document.addEventListener('pointerout', (e) => {
  if (target && !target.contains(e.relatedTarget)) resetTilt();
});
