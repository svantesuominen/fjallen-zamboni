'use strict';
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- Valinnat ---------- */
const COLORS = [['Pinkki', '#f0549b'], ['Sininen', '#2f86cf'], ['Turkoosi', '#27b5b5'], ['Punainen', '#d8343b'],
  ['Keltainen', '#f4c020'], ['Vihreä', '#4aa64e'], ['Violetti', '#8257c8'], ['Musta', '#3a424c']];
// speed = huippunopeus, turn = kääntyvyys, grip = pito (pieni = luistaa), acc = kiihtyvyys,
// brake = jarrut (pieni = liukuu pitkälle), wide = putsausleveys, bounce = kimmoisuus laidasta
const TYRES = {
  nasta:  { name: 'Nastat',    info: 'Tarkat käännökset', speed: 380, turn: 5.6, grip: 40,  acc: 8,   brake: 14,  wide: 63, bounce: 0 },
  maasto: { name: 'Maasturit', info: 'Putsaa leveältä',   speed: 440, turn: 2.6, grip: 14,  acc: 2.2, brake: 4.5, wide: 84, bounce: 0 },
  kesa:   { name: 'Kesärenkaat', info: 'Nopeat ja liukkaat', speed: 620, turn: 3.8, grip: 1.5, acc: 2.6, brake: 1.7, wide: 63, bounce: 0 },
  donitsi:{ name: 'Donitsit',  info: 'Kimpoaa laidasta',  speed: 430, turn: 4.2, grip: 9,   acc: 4,   brake: 6,   wide: 63, bounce: 1.5 },
};
const pick = { color: 0, tyre: 'nasta' };
try {
  const s = JSON.parse(localStorage.getItem('zamboni') || '{}');
  if (COLORS[s.color]) pick.color = s.color;
  if (Object.prototype.hasOwnProperty.call(TYRES, s.tyre)) pick.tyre = s.tyre;
} catch (e) { /* ei tallennustilaa: käytetään oletuksia */ }

const mix = (hex, to, t) => '#' + [1, 3, 5].map(i =>
  Math.round(parseInt(hex.substr(i, 2), 16) * (1 - t) + to * t).toString(16).padStart(2, '0')).join('');
let paint = {};

function around(n, f) { let s = ''; for (let i = 0; i < n; i++) s += f(i * 360 / n, i); return s; }
function wheelSVG(type) {
  const nuts = around(6, a => `<circle r="3.5" cx="15" transform="rotate(${a})" fill="#6d787e"/>`);
  const rim = `<circle r="38" fill="#eceae2"/><circle r="28" fill="#d3d2ca"/>${nuts}<circle r="8" fill="#6d787e"/>`;
  if (type === 'nasta') return `<circle r="72" fill="#222b33"/>${around(18, a => `<circle r="4.5" cx="70" transform="rotate(${a})" fill="#dfe8ee"/>`)}
    ${around(18, a => `<circle r="3" cx="58" transform="rotate(${a + 10})" fill="#a9b7c0"/>`)}${rim}`;
  if (type === 'maasto') return `<circle r="66" fill="#222b33"/>${around(16, a => `<rect x="58" y="-9" width="17" height="17" rx="3" transform="rotate(${a})" fill="#222b33"/>`)}
    <circle r="51" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="7 5 12 5 7 5 9 30"/>${rim}`;
  if (type === 'kesa') return `<circle r="70" fill="#222b33"/><circle r="55" fill="#c3ced4"/><circle r="47" fill="#47545d"/>
    ${around(7, a => `<path d="M0 0L50 -7V7z" transform="rotate(${a})" fill="#e8eef1"/>`)}<circle r="13" fill="#e8eef1"/>`;
  const cols = ['#fff', '#ffd23f', '#3fb7e8', '#7ed957', '#8257c8'];
  return `<circle r="72" fill="#d99a55"/><path d="${donutEdge()}" fill="#ff8fc2"/>
    ${around(20, (a, i) => `<rect x="${i % 2 ? 48 : 33}" y="-3" width="13" height="6" rx="3" transform="rotate(${a}) rotate(${i * 47} ${i % 2 ? 54 : 39} 0)" fill="${cols[i % 5]}"/>`)}
    <circle r="22" fill="#d99a55"/><circle r="15" fill="#47545d"/><circle r="6" fill="#dfe8ee"/>`;
}
function donutEdge() {
  let d = '';
  for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, r = 62 + 4 * Math.sin(a * 9); d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }
  return d + 'z';
}

function applyPick() {
  const c = COLORS[pick.color][1];
  paint = { body: c, dark: mix(c, 0, .28), light: mix(c, 255, .35) };
  for (const k in paint) document.documentElement.style.setProperty('--' + k, paint[k]);
  document.querySelectorAll('.wheel').forEach(w => { w.innerHTML = wheelSVG(pick.tyre); });
  [...$('colors').children].forEach((b, i) => b.setAttribute('aria-pressed', i === pick.color));
  [...$('tyres').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.t === pick.tyre));
  try { localStorage.setItem('zamboni', JSON.stringify(pick)); } catch (e) { /* ok */ }
}
COLORS.forEach(([name, c], i) => {
  const b = document.createElement('button');
  b.style.setProperty('--c', c); b.setAttribute('aria-label', name);
  b.onclick = () => { pick.color = i; applyPick(); };
  $('colors').append(b);
});
for (const t in TYRES) {
  const b = document.createElement('button');
  b.dataset.t = t;
  b.innerHTML = `<svg viewBox="-78 -78 156 156" aria-hidden="true">${wheelSVG(t)}</svg>${TYRES[t].name}<small>${TYRES[t].info}</small>`;
  b.onclick = () => { pick.tyre = t; applyPick(); };
  $('tyres').append(b);
}

/* ---------- Kaukalo ---------- */
const ARENAS = {                           // kaukalon koko, kulman säde ja ennätyksen avain
  halli: { w: 1600, h: 900, r: 250, goal: .96, key: 'ennatys' },
  halko: { w: 1600, h: 720, r: 120, goal: .94, key: 'ennatys-halko' },
};
let arena = 'halli', { w: W, h: H, r: R } = ARENAS.halli;
const FRONT = 52, REAR = 62, INSET = 58;   // törmäyspisteet ja etäisyys laidasta
const TOOL_X = -86;                       // jäänhoitolaitteen paikka
const toolW = () => TYRES[pick.tyre].wide; // laitteen puolikas leveys
const CELL = 16;
let GW, GH, GOAL;                         // GOAL = osuus jäästä, jolla kierros on valmis
const cv = $('rink'), ctx = cv.getContext('2d');
const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ice = layer(W, H), marks = layer(W, H), snow = layer(W, H), shade = layer(W, H), bg = layer(1, 1);
const sx = snow.getContext('2d'), dx = shade.getContext('2d');

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/* Siirtää pisteen kaukalon sisään, m = etäisyys laidasta */
function inside(p, m) {
  const cx = clamp(p.x, R, W - R), cy = clamp(p.y, R, H - R);
  if (cx !== p.x && cy !== p.y) {
    const a = p.x - cx, b = p.y - cy, d = Math.hypot(a, b), k = R - m;
    return d > k ? { x: cx + a / d * k, y: cy + b / d * k } : p;
  }
  return { x: clamp(p.x, m, W - m), y: clamp(p.y, m, H - m) };
}

const logo = new Image();
logo.onload = () => { if (!running) paintIce(); };
logo.src = 'logo.png';
const pond = new Image();                 // Save Pond Hockey, Halkolaiturin jäälle
pond.onload = logo.onload;
pond.src = 'pond-hockey.png';

function paintIce() {
  const m = marks.getContext('2d'); m.clearRect(0, 0, W, H); paintMarks(m);
  const c = ice.getContext('2d');
  if (arena === 'halko') { paintHalkoIce(c, W, H); c.drawImage(marks, 0, 0); return; }
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#9fcfe6'); g.addColorStop(.5, '#82bcd9'); g.addColorStop(1, '#98cae2');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.drawImage(marks, 0, 0);
  // märän jään kiilto
  c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 9; i++) {
    const x = 130 + i * 170, l = c.createLinearGradient(x, 0, x + 90, 0);
    l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.2)'); l.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = l; c.setTransform(1, 0, -.35, 1, 150, 0); c.fillRect(x, 0, 90, H);
  }
  c.restore();
}

/* Käpylä Maanantain logo. Kuvan sisältö mahtuu ympyrään, jonka keskipiste on (124, 136) ja säde 163. */
function paintLogo(c, fill, edge) {
  c.save(); c.translate(W / 2, H / 2);
  c.beginPath(); c.arc(0, 0, 140, 0, TAU); c.fillStyle = fill; c.fill();
  if (edge) { c.strokeStyle = edge; c.lineWidth = 6; c.stroke(); }
  if (logo.complete && logo.naturalWidth) {
    const k = 126 / 163; if (!view.tall) c.rotate(Math.PI / 2);   // ruudulla 90° myötäpäivään
    c.imageSmoothingQuality = 'high'; c.drawImage(logo, -124 * k, -136 * k, 248 * k, 248 * k);
  }
  c.restore();
}

/* Viivat ja maalaukset omana kerroksenaan: täydet värit jäässä, haaleana lumen läpi */
function paintMarks(c) {
  if (arena === 'halko') {               // luonnonjäällä ei ole viivoja, vain logo suorassa
    const q = 150;                          // kuvan ympyrän säde on 240 / 512
    c.fillStyle = 'rgba(244,248,251,.88)'; c.beginPath(); c.arc(W / 2, H / 2, q, 0, TAU); c.fill();
    if (pond.complete && pond.naturalWidth) { const d = q * 512 / 240; c.imageSmoothingQuality = 'high'; c.drawImage(pond, W / 2 - d / 2, H / 2 - d / 2, d, d); }
    return;
  }
  const line = (x, w, col) => { c.fillStyle = col; c.fillRect(x - w / 2, 0, w, H); };
  const ring = (x, y, r, col) => { c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
  const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const red = '#d23a4c', blue = '#2a62b4';
  line(110, 5, red); line(W - 110, 5, red); line(570, 16, blue); line(W - 570, 16, blue); line(W / 2, 16, red);
  for (const s of [0, 1]) {
    const x = s ? W - 110 : 110, dir = s ? -1 : 1;
    c.fillStyle = '#5a9fd6'; c.strokeStyle = red; c.lineWidth = 5;
    c.beginPath(); c.arc(x, H / 2, 58, dir > 0 ? -Math.PI / 2 : Math.PI / 2, dir > 0 ? Math.PI / 2 : Math.PI * 1.5); c.closePath(); c.fill(); c.stroke();
    for (const y of [235, H - 235]) { ring(x + dir * 180, y, 118, red); dot(x + dir * 180, y, 13, red); dot(s ? W - 640 : 640, y, 11, red); }
  }
  paintLogo(c, '#e6f3f9', blue);
}

function paintSnow() {
  sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1;
  sx.fillStyle = '#f4f9fc'; sx.fillRect(0, 0, W, H);
  for (let i = 0; i < 620; i++) {            // kinokset: valo vasemmalta ylhäältä
    const x = rnd(0, W), y = rnd(0, H), r = rnd(14, 62);
    for (const [ox, col] of [[r * .28, '178,205,222'], [-r * .12, '255,255,255']]) {
      const g = sx.createRadialGradient(x + ox, y + ox, 0, x + ox, y + ox, r);
      g.addColorStop(0, `rgba(${col},${col[0] === '1' ? .3 : .75})`); g.addColorStop(1, `rgba(${col},0)`);
      sx.fillStyle = g; sx.fillRect(x + ox - r, y + ox - r, r * 2, r * 2);
    }
  }
  sx.globalAlpha = .24; sx.drawImage(marks, 0, 0); sx.globalAlpha = 1;   // viivat kuultavat lumen läpi
  sx.lineCap = 'round';
  for (let i = 0; i < 110; i++) {            // luistimen jälkiä
    const x = rnd(0, W), y = rnd(0, H), a = rnd(0, TAU), l = rnd(60, 220), b = a + rnd(-1, 1);
    sx.strokeStyle = 'rgba(140,180,204,.4)'; sx.lineWidth = rnd(1.5, 3.5);
    sx.beginPath(); sx.moveTo(x, y); sx.quadraticCurveTo(x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2, x + Math.cos(b) * l, y + Math.sin(b) * l); sx.stroke();
  }
  for (let i = 0; i < 5000; i++) {
    sx.fillStyle = i % 3 ? 'rgba(255,255,255,.9)' : 'rgba(150,186,208,.4)';
    sx.fillRect(rnd(0, W), rnd(0, H), rnd(1, 3.5), rnd(1, 3.5));
  }
  dx.globalCompositeOperation = 'source-over'; dx.fillStyle = 'rgba(22,66,98,.38)'; dx.fillRect(0, 0, W, H);
  dx.globalCompositeOperation = 'destination-out';
}

/* ---------- Näkymä ---------- */
const view = { s: 1, ox: 0, oy: 0, tall: false, w: 0, h: 0, d: 1 };
function resize() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
  const top = $('back').getBoundingClientRect().bottom + 10 || 70, pad = 24;
  Object.assign(view, { w, h, d, tall: arena === 'halli' && h - top > w });
  const rw = view.tall ? H : W, rh = view.tall ? W : H;
  view.s = Math.min((w - pad * 2) / rw, (h - top - pad * 2) / rh);
  view.ox = (w - rw * view.s) / 2; view.oy = top + (h - top - rh * view.s) / 2;
  if (arena === 'halko') {                  // tilaa taloille ylhäällä ja laivoille alhaalla
    const need = HALKO.top + H + HALKO.bottom; view.s = Math.min(w / (W + HALKO.side * 2), (h - top) / need);
    view.ox = (w - W * view.s) / 2; view.oy = top + HALKO.top * view.s + (h - top - need * view.s) * .42;
  }
  $('hint').style.top = Math.round(view.oy + view.s * (view.tall ? W * .76 : H * .22)) + 'px';
  cv.width = bg.width = Math.round(w * d); cv.height = bg.height = Math.round(h * d);
  paintArena();
}
function world(c) {
  const { s, ox, oy, d } = view, k = s * d;
  view.tall ? c.setTransform(0, k, -k, 0, (ox + s * H) * d, oy * d) : c.setTransform(k, 0, 0, k, ox * d, oy * d);
}
function toWorld(px, py) {
  const { s, ox, oy } = view;
  return view.tall ? { x: (py - oy) / s, y: H - (px - ox) / s } : { x: (px - ox) / s, y: (py - oy) / s };
}
function paintArena() {
  const c = bg.getContext('2d'), d = view.d;
  if (arena === 'halko') {
    const { s, ox, oy, w, h } = view; world(c);
    paintHalko(c, -ox / s, -oy / s, (w - ox) / s, (h - oy) / s, W, H, R); return;
  }
  c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#13293f'; c.fillRect(0, 0, view.w, view.h);
  const hats = ['#f0549b', '#ffd23f', '#3fb7e8', '#fff', '#7ed957', '#e5533d'];
  const first = $('back').getBoundingClientRect().bottom + 12;   // ei katsomoa yläpalkin taakse
  for (let y = first, j = 0; y < view.h; y += 26, j++) for (let x = 10; x < view.w; x += 24) {
    c.fillStyle = '#1d3b57'; rr(c, x, y, 17, 17, 4); c.fill();
    const n = (x * 31 + j * 57) % 11;
    if (n < 5) { c.fillStyle = hats[(x + j) % 6]; c.beginPath(); c.arc(x + 8.5, y + 8, 6, 0, TAU); c.fill(); }
  }
  world(c);
  for (const [o, col] of [[30, '#0c1c2c'], [22, '#1f5f99'], [16, '#fbfcfa'], [6, '#f3c63c']]) { c.fillStyle = col; rr(c, -o, -o, W + o * 2, H + o * 2, R + o); c.fill(); }
}

/* ---------- Pelin tila ---------- */
let z, grid, total, cleaned, tool, target = null, pointer = null, running = false, finished = false, melt = 0;
let bits = [], trail = [], trackDist = 0, clock = 0, driven = 0, last = 0;
const keys = {};
let driving = false;                       // viimeksi ohjattu näppäimillä

function setArena(name) {
  arena = name; ({ w: W, h: H, r: R, goal: GOAL } = ARENAS[name]);
  GW = Math.ceil(W / CELL); GH = Math.ceil(H / CELL);
  for (const l of [ice, marks, snow, shade]) { l.width = W; l.height = H; }
  record = records[name];
  $('arena').textContent = name === 'halko' ? 'Takaisin halliin' : 'Pipolätkäjäille!';
}

function newGame() {
  party = 0; Sound.hush();
  z = { x: 340, y: H - INSET, a: 0, s: 0, vx: 0, vy: 0, wob: 0, kx: 0, ky: 0, steer: 0 };
  grid = new Uint8Array(GW * GH); total = cleaned = 0;
  for (let i = 0; i < grid.length; i++) {
    const p = { x: (i % GW + .5) * CELL, y: (Math.floor(i / GW) + .5) * CELL }, q = inside(p, 14);
    if (Math.abs(q.x - p.x) < .01 && Math.abs(q.y - p.y) < .01) { grid[i] = 1; total++; }
  }
  bits = []; trail = []; tool = null; target = pointer = null; clock = driven = melt = trackDist = 0; finished = false;
  paintIce(); paintSnow(); showPct(); showClock();
  $('done').hidden = true; $('hint').classList.remove('off');
}
function showPct() {
  const p = finished ? 1 : Math.min(cleaned / total / GOAL, .99);
  $('fill').style.transform = `translateX(${(p - 1) * 100}%)`; $('pct').textContent = Math.floor(p * 100) + ' %';
}
/* Aikaennätys säilyy tämän selainistunnon ajan */
let record = null;
const records = {};                        // molemmilla areenoilla on oma ennätys
for (const a in ARENAS) try {
  const r = JSON.parse(sessionStorage.getItem(ARENAS[a].key));
  if (r && r.time > 0 && TYRES[r.tyre]) records[a] = r;
} catch (e) { /* ei ennätystä */ }
const longTime = t => { const d = Math.floor(t * 10), m = Math.floor(d / 600); return (m ? m + ' min ' : '') + ((d % 600) / 10).toFixed(1).replace('.', ',') + ' s'; };
const shortTime = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function showClock() {
  const a = shortTime(clock), b = record ? 'Ennätys ' + shortTime(record.time) : '';
  if ($('clock').textContent !== a) $('clock').textContent = a;
  if ($('record').textContent !== b) $('record').textContent = b;
}
const at = (fx, fy) => ({ x: z.x + Math.cos(z.a) * fx - Math.sin(z.a) * fy, y: z.y + Math.sin(z.a) * fx + Math.cos(z.a) * fy });

function step(dt) {
  const t = TYRES[pick.tyre];
  const goal = target;                      // sormi ohittaa näppäimet
  let slow = t.brake;
  let want = 0;
  if (goal && !finished) {
    const gx = goal.x - z.x, gy = goal.y - z.y, d = Math.hypot(gx, gy) - 76;   // nokka pysyy sormen takana
    if (d > 0) {
      const diff = Math.atan2(Math.sin(Math.atan2(gy, gx) - z.a), Math.cos(Math.atan2(gy, gx) - z.a));
      want = t.speed * Math.min(1, d / 120 + .08) * Math.max(.35, Math.cos(diff));
      z.a += clamp(diff * 6, -t.turn, t.turn) * (.3 + .7 * Math.min(1, z.s / 220)) * dt;
    }
  }
  const drive = !goal && driving && !finished;
  const wheel = drive ? (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0) : 0;
  z.steer += (wheel - z.steer) * (1 - Math.exp(-9 * dt));
  if (drive) {                              // nuolet: ylös kaasu, alas jarru, sivuille kääntö
    if (keys.ArrowDown) want = 0;
    else if (keys.ArrowUp) want = t.speed;
    else slow = t.brake * .25;              // ilman kaasua zamboni rullaa
    if (keys.ArrowUp || z.s > 5) z.a += z.steer * t.turn * .65 * (.25 + .75 * Math.min(1, z.s / 220)) * dt;
  }
  z.s += (want - z.s) * (1 - Math.exp(-(want > z.s ? t.acc : slow) * dt));
  if (z.s < 1) z.s = 0;
  const g = 1 - Math.exp(-t.grip * dt);
  z.vx += (Math.cos(z.a) * z.s - z.vx) * g; z.vy += (Math.sin(z.a) * z.s - z.vy) * g;
  const ox = z.x, oy = z.y;
  z.x += (z.vx + z.kx) * dt; z.y += (z.vy + z.ky) * dt;
  z.kx *= Math.exp(-4 * dt); z.ky *= Math.exp(-4 * dt);
  const inset = Math.max(INSET, t.wide - 5);
  const f0 = at(FRONT, 0), r0 = at(-REAR, 0), f = inside(f0, inset), r = inside(r0, inset);
  if (f !== f0 || r !== r0) {               // laita ohjaa zambonin suuntaisekseen
    z.a = Math.atan2(f.y - r.y, f.x - r.x);
    const k = REAR / (FRONT + REAR);
    z.x = r.x + (f.x - r.x) * k; z.y = r.y + (f.y - r.y) * k;
    if (t.bounce) {                         // donitsit kimpoavat, kun laitaan osuu vauhdilla
      const p = f !== f0 ? [f.x - f0.x, f.y - f0.y] : [r.x - r0.x, r.y - r0.y], d = Math.hypot(p[0], p[1]) || 1;
      const nx = p[0] / d, ny = p[1] / d, hit = -(z.vx * nx + z.vy * ny);
      if (hit > 110) {
        z.kx = nx * hit * t.bounce; z.ky = ny * hit * t.bounce; z.vx += nx * hit; z.vy += ny * hit; z.s *= .4; Sound.boing();
        for (let i = 0; i < 10; i++) bits.push({ x: f0.x, y: f0.y, vx: z.kx * .4 + rnd(-160, 160), vy: z.ky * .4 + rnd(-160, 160), r: rnd(4, 8), t: 0, life: .7, c: ['#ff8fc2', '#ffd23f', '#3fb7e8', '#7ed957'][i % 4] });
      }
    }
  }
  const moved = Math.hypot(z.x - ox, z.y - oy);
  if (dt > 0 && moved < z.s * dt * .5) { z.vx = (z.x - ox) / dt; z.vy = (z.y - oy) / dt; }
  driven += moved; z.wob += moved * .06;
  if (driven > 260) $('hint').classList.add('off');
  if (driven > 0 && !finished) { clock += dt; showClock(); }
  if (moved > .01) { tracks(moved); clean(); }
}

function tracks(moved) {
  trackDist += moved; if (trackDist < 13) return; trackDist = 0;
  sx.globalCompositeOperation = 'source-atop';
  for (const [wx, wy] of [[48, -46], [48, 46]]) {
    const p = at(wx + 14, wy); sx.save(); sx.translate(p.x, p.y); sx.rotate(z.a);
    sx.fillStyle = 'rgba(112,156,186,.5)';
    if (pick.tyre === 'nasta') for (const q of [-7, 0, 7]) sx.fillRect(q % 2 * 3, q - 2, 4, 4);
    else if (pick.tyre === 'maasto') { sx.fillRect(-3, -11, 7, 9); sx.fillRect(3, 2, 7, 9); }
    else if (pick.tyre === 'kesa') { sx.fillRect(-7, -7, 14, 3); sx.fillRect(-7, 4, 14, 3); }
    else { sx.fillStyle = ['#ff8fc2', '#ffd23f', '#3fb7e8', '#7ed957'][Math.floor(rnd(0, 4))]; sx.rotate(rnd(0, 3)); sx.fillRect(-5, rnd(-8, 5), 10, 4); }
    sx.restore();
  }
}

function clean() {
  const l = at(TOOL_X, -toolW()), r = at(TOOL_X, toolW());
  if (tool) {
    sx.globalCompositeOperation = 'destination-out';
    for (const c of [sx, dx]) {
      c.fillStyle = c.strokeStyle = '#000'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(tool.l.x, tool.l.y); c.lineTo(tool.r.x, tool.r.y); c.lineTo(r.x, r.y); c.lineTo(l.x, l.y); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); for (const e of [l, r]) { const q = rnd(1, 5); c.moveTo(e.x + q, e.y); c.arc(e.x, e.y, q, 0, TAU); } c.fill();
    }
  }
  tool = { l, r };
  let fresh = 0;
  for (let i = 0; i <= 16; i++) {
    const k = i / 16, gx = Math.floor((l.x + (r.x - l.x) * k) / CELL), gy = Math.floor((l.y + (r.y - l.y) * k) / CELL), n = gy * GW + gx;
    if (gx >= 0 && gx < GW && gy >= 0 && gy < GH && grid[n] === 1) { grid[n] = 2; cleaned++; fresh++; }
  }
  if (fresh) {
    showPct();
    for (const e of [-1, 1]) if (bits.length < 90) {
      const p = at(TOOL_X + 26, e * toolW());
      bits.push({ x: p.x, y: p.y, vx: -Math.sin(z.a) * e * rnd(20, 110) + z.vx * .3, vy: Math.cos(z.a) * e * rnd(20, 110) + z.vy * .3, r: rnd(3, 8), t: 0, life: .5, c: '#fff' });
    }
    if (!finished && cleaned / total >= GOAL) finish();
  }
  const m = at(TOOL_X, 0); trail.push({ x: m.x, y: m.y, t: clock });
}

/* Ennätysjuhla: konfettitykit ruudun alakulmista ja sade ylhäältä. Suunnat lasketaan ruudun mukaan,
   koska halli on pädin pystyasennossa käännettynä. */
const CONFETTI = ['#f0549b', '#ffd23f', '#3fb7e8', '#7ed957', '#ffffff', '#ff7a3d', '#8257c8'];
let party = 0;
function confetti(px, py, vx, vy, g, life) {
  const a = toWorld(px, py), b = toWorld(px + vx, py + vy), c = toWorld(px, py + g);
  bits.push({ x: a.x, y: a.y, vx: b.x - a.x, vy: b.y - a.y, gx: c.x - a.x, gy: c.y - a.y, r: rnd(5, 10) / view.s, t: .001, life, c: CONFETTI[Math.floor(rnd(0, CONFETTI.length))], sq: rnd(.1, 6) });
}
function celebrate(dt) {
  const before = party; party = Math.max(0, party - dt);
  const { w, h } = view;
  for (const shot of [6.95, 5.9, 4.8, 3.5]) if (before > shot && party <= shot) {
    for (let i = 0; i < 70; i++) for (const side of [0, 1])
      confetti(side ? w : 0, h, (side ? -1 : 1) * rnd(.08, .75) * w, -rnd(.7, 1.6) * h, h * .95, rnd(2, 3.2));
  }
  for (let n = dt * 110 + Math.random(); n >= 1; n--) confetti(rnd(0, w), -20, rnd(-40, 40), rnd(.16, .34) * h, h * .03, rnd(3, 4.5));
}

function finish() {
  finished = true; showPct();
  const cols = ['#f0549b', '#ffd23f', '#3fb7e8', '#7ed957', '#fff', paint.body];
  for (let i = 0; i < 160; i++) bits.push({ x: rnd(0, W), y: rnd(-60, H), vx: rnd(-50, 50), vy: rnd(-50, 50), r: rnd(6, 12), t: -rnd(0, .8), life: rnd(2, 4), c: cols[i % 6], sq: rnd(0, 6) });
  const old = record, best = !old || clock < old.time;
  if (best) { Sound.fanfare(); party = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 7; } else Sound.win();
  if (best) { record = records[arena] = { time: clock, tyre: pick.tyre }; try { sessionStorage.setItem(ARENAS[arena].key, JSON.stringify(record)); } catch (e) { /* ok */ } }
  $('doneTitle').textContent = best ? 'Uusi aikaennätys!' : 'Jää on valmis!';
  $('time').textContent = 'Aika: ' + longTime(clock);
  $('best').textContent = best ? (old ? 'Vanha ennätys: ' + longTime(old.time) : 'Pystytkö parempaan?')
    : `Ennätys: ${longTime(old.time)}, ${TYRES[old.tyre].name}`;
  showClock();
  const run = z; setTimeout(() => { if (running && finished && z === run) $('done').hidden = false; }, best ? 2300 : 1500);
}

/* ---------- Piirto ---------- */
function drawZamboni(c) {
  const box = (x, y, w, h, r, col) => { c.fillStyle = col; rr(c, x, y, w, h, r); c.fill(); };
  c.save(); c.translate(z.x, z.y); c.rotate(z.a);
  if (pick.tyre === 'donitsi') { const b = 1 + Math.abs(Math.sin(z.wob)) * .08; c.scale(b, b); c.rotate(Math.sin(z.wob) * .05); }
  box(-96, -56, 196, 126, 20, 'rgba(14,44,68,.28)');
  // renkaat
  for (const x of [26, -58]) for (const y of [-58, 40]) {
    const donut = pick.tyre === 'donitsi';
    box(x, y, 44, 18, donut ? 9 : 5, donut ? '#ff8fc2' : '#222b33');
    const roll = (z.wob * 16) % 11;
    for (let i = 0; i < 4; i++) {
      const q = x + 2 + ((i * 11 - roll) % 44 + 44) % 44 * .88;
      if (pick.tyre === 'nasta') { c.fillStyle = '#dfe8ee'; c.fillRect(q, y + 3, 3, 3); c.fillRect(q, y + 12, 3, 3); }
      else if (pick.tyre === 'maasto') { c.fillStyle = '#5b6872'; c.fillRect(q, y, 4, 18); }
      else if (donut) { c.fillStyle = ['#fff', '#ffd23f', '#3fb7e8', '#7ed957'][i]; c.fillRect(q, y + (i % 2 ? 3 : 11), 5, 3); }
    }
    if (pick.tyre === 'kesa') { c.fillStyle = '#5b6872'; c.fillRect(x + 2, y + 5, 40, 2); c.fillRect(x + 2, y + 11, 40, 2); }
  }
  // jäänhoitolaite
  const w = toolW() + 1;
  box(-102, 4 - w, 10, w * 2 - 8, 3, '#5f7f92'); box(-96, -w, 36, w * 2, 5, '#aab4b9'); box(-90, 8 - w, 20, w * 2 - 16, 3, '#d5dbdd');
  c.fillStyle = '#7d8a91'; c.fillRect(-96, -w, 36, 6); c.fillRect(-96, w - 6, 36, 6);
  // runko
  box(-66, -46, 158, 92, 9, paint.dark); box(-64, -44, 154, 88, 8, paint.body);
  box(-62, -30, 42, 60, 6, '#4d585f');
  box(86, -42, 12, 18, 5, '#fff'); box(86, 24, 12, 18, 5, '#fff');
  box(84, -20, 8, 14, 3, '#ffe9a3'); box(84, 6, 8, 14, 3, '#ffe9a3');
  // säiliön kansi
  box(-12, -42, 96, 84, 8, '#f6f5f0'); box(-12, -33, 96, 66, 6, paint.light); box(-18, -44, 10, 88, 3, paint.dark);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '900 19px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif';
  c.fillStyle = paint.dark; c.save(); c.translate(38, 0); c.fillText('FJALLE', 0, 1); c.restore();
  // kuski
  box(-64, -17, 14, 34, 6, '#26313a');
  c.strokeStyle = '#26313a'; c.lineWidth = 4; c.beginPath(); c.arc(-24, 0, 10, 0, TAU); c.stroke();
  c.strokeStyle = '#1c3f63'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-44, -15); c.lineTo(-27, -10); c.moveTo(-44, 15); c.lineTo(-27, 10); c.stroke();
  box(-54, -20, 18, 40, 9, '#1c3f63');
  const ball = (x, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, 0, r, 0, TAU); c.fill(); };
  ball(-42, 14, '#fff'); ball(-43, 12, '#ffd23f'); ball(-45, 5, '#fff');
  c.restore();
}

function draw(now) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg, 0, 0);
  world(ctx); ctx.save(); rr(ctx, 0, 0, W, H, R); ctx.clip();
  ctx.drawImage(ice, 0, 0);
  // hallin valot heijastuvat märästä jäästä
  for (let i = 0; i < 4; i++) {
    const x = 230 + i * 380 + Math.sin(now / 1900 + i) * 14 + (z.x - W / 2) * .06, y = H / 2 + (i % 2 ? 170 : -170) + (z.y - H / 2) * .06;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, .42);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 170);
    const lamp = arena === 'halko' ? '255,222,160' : '255,255,255';
    g.addColorStop(0, `rgba(${lamp},.5)`); g.addColorStop(.35, `rgba(${lamp},.18)`); g.addColorStop(1, `rgba(${lamp},0)`);
    ctx.fillStyle = g; ctx.fillRect(-170, -170, 340, 340); ctx.restore();
  }
  // juuri levitetty vesi on hetken tummempaa
  while (trail.length && clock - trail[0].t > 2.4) trail.shift();
  ctx.strokeStyle = 'rgba(30,104,150,.13)'; ctx.lineWidth = toolW() * 2 - 4; ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  for (const age of [2.4, 1.5, .7]) {
    ctx.beginPath(); let on = false;
    for (const p of trail) if (clock - p.t < age) { on ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); on = true; }
    ctx.stroke();
  }
  if (melt < 1) {
    ctx.globalAlpha = 1 - melt;
    ctx.drawImage(shade, 4, 6); ctx.drawImage(snow, 0, 0); ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (target && !finished) {
    ctx.strokeStyle = paint.dark; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(target.x, target.y, 46 + Math.sin(now / 160) * 4, 0, TAU); ctx.stroke();
  }
  for (const b of bits) if (!b.sq) dotBit(b);
  drawZamboni(ctx);
  for (const b of bits) if (b.sq && b.t > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, (b.life - b.t) * 2); ctx.translate(b.x, b.y); ctx.rotate(b.sq + b.t * 4);
    ctx.scale(1, Math.abs(Math.cos(b.sq * 3 + b.t * 6)) * .8 + .2);   // paperi pyörii ilmassa
    ctx.fillStyle = b.c; ctx.fillRect(-b.r, -b.r / 2, b.r * 2, b.r); ctx.restore();
  }
  if (arena === 'halko') {                  // hiljainen lumisade
    ctx.setTransform(view.d, 0, 0, view.d, 0, 0); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath();
    for (let i = 0; i < 80; i++) {
      const r = 1 + i % 3 * .7, x = (i * 97.3 + Math.sin(now / 1700 + i) * 16 + now * .006) % view.w, y = (i * 61.7 + now * (.018 + i % 5 * .006)) % view.h;
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fill();
  }
}
function dotBit(b) { ctx.globalAlpha = 1 - b.t / b.life; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }

function frame(now) {
  if (!running) return;
  const dt = Math.min((now - last) / 1000, .05); last = now;
  if (dt > 0) {
    step(dt / 2); step(dt / 2);
    for (const b of bits) { b.t += dt; if (b.t > 0) { if (b.gx !== undefined) { b.vx += b.gx * dt; b.vy += b.gy * dt; } b.x += b.vx * dt; b.y += b.vy * dt; } }
    bits = bits.filter(b => b.t < b.life);
    if (party > 0) celebrate(dt);
    if (finished) melt = Math.min(1, melt + dt / 1.2);
  }
  draw(now); Sound.drive(z.s / 520);
  requestAnimationFrame(frame);
}

/* ---------- Ääni ---------- */
const Sound = {
  on: true, ac: null,
  start() {
    if (!this.ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const a = this.ac = new AC();
      this.motor = a.createOscillator(); this.motor.type = 'sawtooth'; this.motor.frequency.value = 42;
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
      this.mg = a.createGain(); this.mg.gain.value = 0;
      this.motor.connect(lp); lp.connect(this.mg); this.mg.connect(a.destination); this.motor.start();
      const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), ch = buf.getChannelData(0); this.noise = buf;
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      const n = a.createBufferSource(); n.buffer = buf; n.loop = true;
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = .5;
      this.wg = a.createGain(); this.wg.gain.value = 0; n.connect(bp); bp.connect(this.wg); this.wg.connect(a.destination); n.start();
    }
    if (this.on) this.ac.resume();
  },
  drive(v) {
    if (!this.ac) return; const t = this.ac.currentTime, live = running && this.on;
    this.motor.frequency.setTargetAtTime(42 + v * 50, t, .12);
    this.mg.gain.setTargetAtTime(live ? .07 + v * .06 : 0, t, .1); this.wg.gain.setTargetAtTime(live ? v * .035 : 0, t, .1);
  },
  boing() {
    if (!this.ac || !this.on) return;
    const t = this.ac.currentTime, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(420, t + .18);
    g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .3);
    o.connect(g); g.connect(this.ac.destination); o.start(t); o.stop(t + .3);
  },
  /* Isot fanfaarit: torvisoinnut, patarummut ja symbaalit */
  fanfare() {
    if (!this.ac || !this.on) return;
    this.hush();
    const a = this.ac, T = a.currentTime + .05, out = this.party = a.createGain(), comp = a.createDynamicsCompressor();
    out.gain.value = .55; out.connect(comp); comp.connect(a.destination);
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const horn = (m, t, d, v) => {
      const lp = a.createBiquadFilter(), g = a.createGain(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(500, T + t); lp.frequency.linearRampToValueAtTime(3200, T + t + .06); lp.frequency.linearRampToValueAtTime(1500, T + t + d);
      g.gain.setValueAtTime(.0001, T + t); g.gain.linearRampToValueAtTime(v, T + t + .03); g.gain.setValueAtTime(v * .8, T + t + d * .7); g.gain.linearRampToValueAtTime(.0001, T + t + d);
      lp.connect(g); g.connect(out);
      for (const c of [-7, 6]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = c; o.connect(lp); o.start(T + t); o.stop(T + t + d + .05); }
    };
    const drum = (t, v) => {
      const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(130, T + t); o.frequency.exponentialRampToValueAtTime(58, T + t + .18);
      g.gain.setValueAtTime(v, T + t); g.gain.exponentialRampToValueAtTime(.001, T + t + .5); o.connect(g); g.connect(out); o.start(T + t); o.stop(T + t + .55);
    };
    const cymbal = (t, d) => {
      const n = a.createBufferSource(), hp = a.createBiquadFilter(), g = a.createGain(); n.buffer = this.noise; hp.type = 'highpass'; hp.frequency.value = 5200;
      g.gain.setValueAtTime(.32, T + t); g.gain.exponentialRampToValueAtTime(.001, T + t + d); n.connect(hp); hp.connect(g); g.connect(out); n.start(T + t); n.stop(T + t + d);
    };
    // [aika, kesto, soinnun sävelet]: C, F, G ja loppusointu C
    const score = [[0, .15, 67], [.17, .15, 67], [.34, .15, 67], [.51, .5, 60, 64, 67, 72], [1.05, .3, 60, 65, 69, 72], [1.38, .3, 62, 67, 71, 74], [1.71, .62, 64, 67, 72, 76],
      [2.4, .15, 72], [2.57, .15, 72], [2.74, .15, 74], [2.91, .34, 65, 69, 72, 77], [3.28, .34, 67, 71, 74, 79], [3.65, 2.1, 60, 67, 72, 76, 79, 84]];
    for (const [t, d, ...ms] of score) { ms.forEach(m => horn(m, t, d, ms.length > 1 ? .13 : .24)); if (ms.length > 1) { horn(ms[0] - 12, t, d, .16); drum(t, .8); } }
    for (let i = 0; i < 9; i++) drum(3.02 + i * .07, .25 + i * .05);
    cymbal(.51, 1); cymbal(1.71, 1.1); cymbal(3.65, 2);
  },
  hush() {
    if (!this.party) return;
    const g = this.party, t = this.ac.currentTime; this.party = null;
    g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .04); setTimeout(() => g.disconnect(), 400);
  },
  win() {
    if (!this.ac || !this.on) return;
    [523, 659, 784, 1047].forEach((f, i) => {
      const t = this.ac.currentTime + i * .15, o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.001, t + (i === 3 ? .9 : .3));
      o.connect(g); g.connect(this.ac.destination); o.start(t); o.stop(t + 1);
    });
  },
};

/* ---------- Ohjaus ---------- */
cv.addEventListener('pointerdown', e => {
  if (pointer !== null) return;             // vain ensimmäinen sormi ohjaa
  driving = false; pointer = e.pointerId; target = toWorld(e.clientX, e.clientY);
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
  Sound.start();
});
cv.addEventListener('pointermove', e => { if (e.pointerId === pointer) target = toWorld(e.clientX, e.clientY); });
const release = e => { if (e.pointerId === pointer) pointer = target = null; };
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, release);
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
addEventListener('keydown', e => { if (running && e.key.startsWith('Arrow')) { keys[e.key] = driving = true; e.preventDefault(); } });
addEventListener('keyup', e => { keys[e.key] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
addEventListener('resize', () => { if (running) { pointer = target = null; resize(); } });
document.addEventListener('visibilitychange', () => {
  pointer = target = null;
  if (Sound.ac) document.hidden ? Sound.ac.suspend() : Sound.on && Sound.ac.resume();
});

function play() {
  $('garage').hidden = true; $('garage').classList.remove('leaving'); $('game').hidden = false;
  running = true; resize(); newGame(); last = performance.now(); requestAnimationFrame(frame);
}
function garage() { running = false; party = 0; Sound.hush(); Sound.drive(0); $('game').hidden = true; $('garage').hidden = false; }
$('go').onclick = () => {
  if ($('garage').classList.contains('leaving')) return;
  Sound.start(); $('garage').classList.add('leaving'); setTimeout(play, 850);
};
$('back').onclick = $('change').onclick = garage;
$('again').onclick = newGame;
$('arena').onclick = () => { setArena(arena === 'halli' ? 'halko' : 'halli'); resize(); newGame(); };
$('sound').onclick = () => {
  Sound.on = !Sound.on; $('sound').setAttribute('aria-pressed', Sound.on); $('sound').textContent = Sound.on ? 'Ääni: päällä' : 'Ääni: pois';
  if (Sound.on) Sound.start(); else Sound.hush();
};
if (matchMedia('(hover: hover) and (pointer: fine)').matches) $('hint').innerHTML = 'Vedä hiirellä, niin zamboni ajaa perässä.<br>Tai aja nuolilla: ↑ kaasu, ↓ jarru, ← → käännä.';
applyPick(); setArena('halli');
