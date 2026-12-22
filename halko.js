'use strict';
/* Halkolaituri, Helsinki. Katsotaan länteen: ylhäällä Pohjoisranta, alhaalla laituri ja purjelaivat,
   vasemmalla (etelässä) laiturin tyvi ja autot, oikealla (pohjoisessa) avoin jää. y = 0 on jään yläreuna. */
const HALKO = { top: 345, bottom: 250, side: 60 };

function paintHalko(c, X0, Y0, X1, Y1, W, H, R) {
  let seed = 7;
  const rand = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
  const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
  const line = (x1, y1, x2, y2, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const oval = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
  const glow = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const SNOW = '#edf2f8', LIT = '#ffd98a', DARK = '#33404f', BASE = -120;
  c.lineCap = 'butt'; c.lineJoin = 'round';

  /* ---- Taivas ---- */
  const sky = c.createLinearGradient(0, Y0, 0, BASE);
  sky.addColorStop(0, '#13293f'); sky.addColorStop(.55, '#3a4257'); sky.addColorStop(1, '#a8705a');
  box(X0, Y0, X1 - X0, BASE - Y0, sky);

  /* ---- Talot ---- */
  const win = (x, y, w, h, o = {}) => {
    const col = rand() < (o.lit || .3) ? LIT : DARK;
    if (o.frame) box(x - 1.5, y - 1.5, w + 3, h + 3, o.frame);
    if (o.arch) { c.fillStyle = col; c.beginPath(); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); } else box(x, y, w, h, col);
    if (w > 6) box(x + w / 2 - .5, y, 1, h, 'rgba(255,255,255,.35)');
  };
  const rows = (x, y, w, h, nx, ny, ww, wh, o) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) win(x + (i + .5) * w / nx - ww / 2, y + (j + .5) * h / ny - wh / 2, ww, wh, typeof o === 'function' ? o(i, j) : o); };
  const B = BASE;
  // kaukaiset talot reunoille
  for (let x = X0; x < -290; x += 70) { const h = 45 + (x * 7 % 23 + 23) % 23; box(x, B - h, 71, h, '#5a4a4c'); rows(x, B - h + 4, 70, h - 8, 5, 3, 5, 7); box(x, B - h - 4, 71, 5, SNOW); }
  for (let x = 1860; x < X1; x += 80) { const h = 40 + x * 3 % 31; box(x, B - h, 81, h, '#4c5566'); rows(x, B - h + 4, 80, h - 8, 6, 3, 5, 6); box(x, B - h - 4, 81, 5, SNOW); }
  // Uspenskin katedraali etelässä
  {
    const x = -215, brick = '#8d4334', green = '#5f9c86', gold = '#f2c14e';
    const cupola = (cx, y, w, h) => { box(cx - w / 2, y - h * .5, w, h * .5, brick); win(cx - w * .15, y - h * .4, w * .3, h * .3, { arch: 1, lit: 1 }); poly([[cx - w * .62, y - h * .5], [cx, y - h * 1.15], [cx + w * .62, y - h * .5]], green); oval(cx, y - h * 1.18, w * .13, w * .16, gold); box(cx - .8, y - h * 1.18 - w * .5, 1.6, w * .4, gold); box(cx - 3, y - h * 1.18 - w * .4, 6, 1.4, gold); };
    oval(x, B, 105, 16, '#6d6460');
    box(x - 62, B - 58, 124, 58, brick); box(x - 34, B - 76, 68, 76, '#9a4b3a');
    for (const s of [-1, 1]) { cupola(x + s * 50, B - 56, 18, 38); cupola(x + s * 26, B - 74, 14, 30); }
    cupola(x, B - 74, 38, 62);
    for (const i of [-2, -1, 0, 1, 2]) win(x + i * 22 - 5, B - 44, 10, 28, { arch: 1, lit: .8, frame: 0 });
    poly([[x - 66, B - 58], [x - 58, B - 64], [x - 36, B - 64], [x - 36, B - 58]], SNOW); poly([[x + 66, B - 58], [x + 58, B - 64], [x + 36, B - 64], [x + 36, B - 58]], SNOW);
  }
  // punatiilinen kulmatalo Rauhankadun eteläpuolella
  box(-85, B - 126, 215, 126, '#7b3a30'); box(-85, B - 20, 215, 20, '#5e2f2a');
  rows(-80, B - 122, 205, 102, 9, 6, 10, 11, { frame: '#d9cfc4' }); rows(-80, B - 18, 205, 16, 7, 1, 13, 11, { lit: .5 });
  poly([[-90, B - 126], [-70, B - 144], [116, B - 144], [135, B - 126]], SNOW); box(-90, B - 128, 225, 4, '#4a2622');
  // Rauhankatu
  box(130, B - 62, 46, 62, '#4b4a52'); rows(131, B - 60, 44, 56, 4, 4, 5, 7);
  // vaalea jugendtalo torneineen
  {
    const x = 176, w = 566, wall = '#c3c5b6', trim = '#dcddd0', roof = '#2f3742';
    poly([[x + 20, B - 128], [x + 60, B - 166], [x + w - 40, B - 158], [x + w - 6, B - 128]], roof);
    poly([[x + 190, B - 143], [x + 200, B - 163], [x + w - 48, B - 158], [x + w - 36, B - 143]], SNOW);
    for (let i = 0; i < 8; i++) { const q = x + 208 + i * 38; poly([[q - 8, B - 138], [q, B - 153], [q + 8, B - 138]], roof); win(q - 2.5, B - 143, 5, 6, { lit: .5 }); }
    box(x, B - 130, w, 130, wall); box(x, B - 24, w, 24, '#8f8d84'); box(x, B - 131, w, 4, trim); box(x, B - 50, w, 2, trim); box(x, B - 26, w, 3, trim);
    rows(x + 86, B - 126, w - 110, 100, 17, 4, 11, 15, (i, j) => ({ frame: trim, arch: j === 0 || i % 5 === 2, lit: .28 }));
    rows(x + 90, B - 22, w - 120, 22, 10, 1, 14, 17, (i) => ({ arch: 1, lit: i === 3 || i === 7 ? 1 : .15 }));
    // päätykolmiot
    for (const [gx, gw, gh] of [[x + 128, 82, 56], [x + 352, 60, 30]]) {
      poly([[gx - gw / 2, B - 126], [gx - gw * .36, B - 126 - gh * .45], [gx - gw * .12, B - 126 - gh * .8], [gx, B - 126 - gh], [gx + gw * .12, B - 126 - gh * .8], [gx + gw * .36, B - 126 - gh * .45], [gx + gw / 2, B - 126]], wall);
      c.strokeStyle = SNOW; c.lineWidth = 3; c.beginPath(); c.moveTo(gx - gw / 2, B - 126); c.lineTo(gx - gw * .36, B - 126 - gh * .45); c.lineTo(gx, B - 126 - gh); c.lineTo(gx + gw * .36, B - 126 - gh * .45); c.lineTo(gx + gw / 2, B - 126); c.stroke();
      rows(gx - gw * .26, B - 128 - gh * .35, gw * .52, 16, 5, 1, 5, 12, { arch: 1, lit: .5 });
    }
    // tornit
    const tower = (cx, tw, th, dome, spire) => {
      const g = c.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0); g.addColorStop(0, '#9da094'); g.addColorStop(.4, '#d3d5c7'); g.addColorStop(1, '#a4a79b');
      box(cx - tw / 2, B - th, tw, th, g); box(cx - tw / 2, B - 24, tw, 24, '#85837b'); box(cx - tw / 2 - 2, B - th, tw + 4, 4, trim);
      rows(cx - tw / 2 + 2, B - th + 6, tw - 4, 18, Math.round(tw / 9), 1, 4.5, 13, { arch: 1, lit: .5 });
      rows(cx - tw / 2 + 4, B - th + 30, tw - 8, th - 58, Math.max(1, Math.round(tw / 22)), 4, 9, 14, { frame: trim, lit: .4 });
      const y = B - th; c.fillStyle = roof; c.beginPath(); c.moveTo(cx - tw / 2, y);
      c.bezierCurveTo(cx - tw * .5, y - dome * .75, cx - tw * .2, y - dome * .7, cx - tw * .17, y - dome); c.lineTo(cx + tw * .17, y - dome); c.bezierCurveTo(cx + tw * .2, y - dome * .7, cx + tw * .5, y - dome * .75, cx + tw / 2, y); c.fill();
      box(cx - tw * .15, y - dome - spire * .28, tw * .3, spire * .28, '#6f8d86'); poly([[cx - tw * .2, y - dome - spire * .28], [cx, y - dome - spire], [cx + tw * .2, y - dome - spire * .28]], roof);
      c.strokeStyle = SNOW; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - tw * .4, y - dome * .42); c.quadraticCurveTo(cx - tw * .28, y - dome * .7, cx - tw * .1, y - dome * .78); c.stroke();
    };
    tower(x + 44, 62, 158, 26, 38); tower(x + w - 18, 32, 146, 18, 34);
    // vihreä parveke valoineen
    box(x + 6, B - 58, 78, 8, '#2f5a41'); for (let i = 0; i < 9; i++) disc(x + 11 + i * 8.5, B - 57 + (i % 2) * 3, 1.8, LIT);
    for (const q of [x + 300, x + 430]) { box(q, B - 78, 34, 7, '#39424c'); }
  }
  // roosa uusrenessanssitalo
  {
    const x = 742, w = 268, wall = '#c67c69', trim = '#ecd3bd';
    box(x, B - 118, w, 118, wall); box(x, B - 28, w, 28, '#a5614f');
    poly([[x, B - 122], [x + 10, B - 134], [x + w - 8, B - 134], [x + w, B - 122]], '#39404a'); box(x + 14, B - 137, w - 30, 5, SNOW);
    for (const q of [40, 110, 190]) box(x + q, B - 148, 16, 14, '#39404a');
    box(x - 1, B - 124, w + 2, 6, trim); box(x, B - 92, w, 2.5, trim); box(x, B - 60, w, 2.5, trim); box(x, B - 30, w, 3, trim);
    rows(x + 4, B - 118, w - 8, 88, 11, 3, 11, 18, (i, j) => ({ frame: trim, arch: j === 0, lit: .4 }));
    rows(x + 4, B - 27, w - 8, 27, 9, 1, 14, 20, i => ({ arch: 1, lit: i === 1 || i === 6 ? 1 : .35 }));
    box(x + 8, B - 72, 40, 6, trim); box(x + 190, B - 72, 46, 6, trim);
  }
  // okrankeltainen kerrostalo
  {
    const x = 1010, w = 362, wall = '#cfa35b';
    poly([[x, B - 138], [x + 22, B - 158], [x + w - 26, B - 152], [x + w, B - 138]], '#333b45'); poly([[x + 10, B - 142], [x + 24, B - 155], [x + w - 30, B - 150], [x + w - 12, B - 142]], SNOW);
    line(x, B - 139, x + 24, B - 159, '#4f8d6b', 5); line(x + 24, B - 159, x + 150, B - 157, '#4f8d6b', 4);
    box(x, B - 138, w, 138, wall); box(x, B - 34, w, 34, '#8e6d5d'); box(x + 165, B - 138, 2, 104, '#a47c3f');
    box(x - 1, B - 141, w + 2, 4, '#efe4cc'); box(x, B - 116, w, 5, '#efe4cc'); box(x, B - 36, w, 3, '#efe4cc');
    rows(x + 6, B - 136, w - 12, 20, 14, 1, 10, 12, { frame: '#efe4cc', lit: .5 }); rows(x + 6, B - 111, w - 12, 76, 14, 4, 10, 12, { frame: '#9c5a3e', lit: .5 });
    rows(x + 6, B - 32, w - 12, 30, 12, 1, 12, 16, { lit: .4 });
  }
  // koristeellinen punatiilitalo savupiippuineen
  {
    const x = 1372, w = 218, wall = '#96492f';
    for (const q of [14, 40, 62, 120, 148, 190]) box(x + q, B - 116, 11, 20, '#3a2f30');
    box(x, B - 98, w, 98, wall); box(x, B - 24, w, 24, '#6d3a2c'); box(x - 2, B - 102, w + 4, 6, '#c9824d'); box(x, B - 107, w, 5, SNOW);
    for (const y of [74, 50, 26]) box(x, B - y, w, 2.5, '#c9824d');
    rows(x + 4, B - 96, w - 8, 72, 12, 3, 8, 14, (i, j) => ({ arch: j < 2, lit: .3 })); rows(x + 4, B - 22, w - 8, 20, 9, 1, 11, 14, { lit: .4 });
  }
  // Merihaka ja punainen torni taustalla
  for (const [x, w, h] of [[1742, 42, 104], [1796, 44, 118]]) { box(x, B - h, w, h, '#aeb9c6'); rows(x + 2, B - h + 4, w - 4, h - 8, 5, 10, 5, 5, { lit: .4 }); }
  box(1728, B - 44, 134, 44, '#7d93a6'); rows(1730, B - 42, 130, 40, 13, 4, 7, 5, { lit: .5 });
  box(1642, B - 122, 80, 122, '#7a352f'); box(1638, B - 126, 88, 5, '#4a2622'); rows(1645, B - 118, 74, 114, 5, 8, 7, 7, { lit: .3 });
  poly([[1590, B], [1590, B - 48], [1618, B - 70], [1646, B - 48], [1646, B]], '#8a4033'); poly([[1586, B - 46], [1618, B - 74], [1650, B - 46], [1618, B - 66]], SNOW); rows(1594, B - 46, 48, 42, 4, 2, 6, 10, { arch: 1 });

  /* ---- Pohjoisranta ja rantamuuri ---- */
  box(X0, B, X1 - X0, 30, '#5b5f6b'); box(X0, B, X1 - X0, 4, '#c9d0da'); box(X0, B + 24, X1 - X0, 8, SNOW);
  const car = (x, y, col) => { box(x + 9, y - 13, 21, 8, '#243140'); poly([[x + 7, y - 6], [x + 12, y - 14], [x + 28, y - 14], [x + 34, y - 6]], col); box(x + 13, y - 12, 7, 5, '#243140'); box(x + 21, y - 12, 7, 5, '#243140'); box(x, y - 7, 42, 7, col); box(x + 12, y - 16, 16, 2.5, SNOW); disc(x + 9, y, 3.6, '#1b232c'); disc(x + 33, y, 3.6, '#1b232c'); disc(x, y - 4, 1.6, LIT); };
  ['#b8322f', '#e9edf0', '#30455c', '#7b8791', '#e9edf0', '#1f2730', '#4d7fae', '#e9edf0', '#7a2a2a', '#7b8791'].forEach((col, i) => car(-240 + i * 205 + rand(0, 60), B + 20, col));
  const tree = (x, y, len, a, w) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; line(x, y, x2, y2, '#2b2a30', w); if (len > 5) for (const d of [-.5, .1, .55]) tree(x2, y2, len * rand(.58, .74), a + d + rand(-.12, .12), w * .62); };
  for (const x of [-40, 110, 330, 480, 640, 850, 1000, 1160, 1310, 1470, 1620]) tree(x, B + 27, 21, -Math.PI / 2, 3.4);
  for (let x = -190; x < X1; x += 240) { line(x, B + 28, x, B - 34, '#7f8d99', 2.4); glow(x, B - 34, 46, '255,196,110', .55); disc(x, B - 34, 4, '#fff1cc'); }
  box(151, B - 6, 6, 18, '#20262d'); disc(154, B - 2, 2.4, '#ff4a3d');
  // punagraniittinen muuri, lunta päällä
  const wallY = B + 32;
  box(X0, wallY, X1 - X0, 24, '#9b8579');
  c.fillStyle = 'rgba(60,45,45,.35)'; for (let j = 0; j < 3; j++) { c.fillRect(X0, wallY + j * 8, X1 - X0, 1.2); for (let x = Math.floor(X0 / 42) * 42 + (j % 2) * 21; x < X1; x += 42) c.fillRect(x, wallY + j * 8, 1.2, 8); }
  for (let x = Math.floor(X0 / 60) * 60; x < X1; x += 60) oval(x + 30, wallY, 34, 5 + rand(0, 3), SNOW);
  for (const q of [0, 1]) line(560 + q * 12, wallY - 6, 560 + q * 12, wallY + 25, '#4d565e', 2); for (let i = 0; i < 5; i++) line(560, wallY + i * 5.5, 572, wallY + i * 5.5, '#4d565e', 1.6);

  /* ---- Lumi jään ympärillä ---- */
  const ground = wallY + 22;
  const g = c.createLinearGradient(0, ground, 0, ground + 160); g.addColorStop(0, '#c3cbdb'); g.addColorStop(1, '#dfe6f0');
  box(X0, ground, X1 - X0, Y1 - ground, g);
  for (let i = 0; i < 260; i++) { const x = rand(X0, X1), y = rand(ground + 20, Y1); oval(x, y, rand(12, 50), rand(4, 12), i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(150,170,198,.2)'); }

  /* ---- Veneet rantamuurin vieressä ---- */
  const boat = (x, w, hull, o) => {
    const y = -20, h = o.h || 20;
    oval(x + w / 2, y + 1, w * .54, 7, 'rgba(60,80,110,.35)');
    poly([[x, y - h], [x + w, y - h - 5], [x + w * .93, y], [x + w * .05, y]], hull);
    line(x + 1, y - h, x + w, y - h - 5, o.rail || '#fff', 3); if (o.stripe) line(x + 3, y - h * .45, x + w * .96, y - h * .5, o.stripe, 2);
    const cx = x + w * o.cab, cw = w * .3; box(cx, y - h - 17, cw, 17, o.house || '#eef1f2'); rows(cx + 1, y - h - 15, cw - 2, 9, o.n || 4, 1, 6, 6, { lit: .2 }); box(cx - 3, y - h - 21, cw + 6, 5, SNOW);
    line(cx + cw * .4, y - h - 21, cx + cw * .4, y - h - 42, '#4b545c', 2);
    if (o.extra) o.extra(cx, y - h, cw);
  };
  boat(800, 168, '#2c343c', { cab: .28, rail: '#8b96a0', n: 5 });
  boat(1004, 142, '#2f7cc0', { cab: .12, house: '#dfe6ea', extra: (x, y) => disc(x + 6, y - 22, 3, '#e2662f') });
  boat(1160, 150, '#2a5fa3', { cab: .3, h: 16, stripe: '#fff', extra: (x, y, w) => poly([[x + w + 4, y], [x + w + 14, y - 14], [x + w + 44, y - 12], [x + w + 54, y]], '#5d7466') });
  boat(1334, 214, '#f3f5f5', { cab: .36, h: 24, rail: '#8b96a0', n: 5, extra: (x, y, w) => { box(x + w * .2, y - 34, w * .55, 14, '#f3f5f5'); rows(x + w * .22, y - 32, w * .5, 9, 3, 1, 7, 6, { lit: .2 }); box(x - 14, y - 3, 13, 12, '#e2662f'); disc(x + w + 9, y - 7, 5, '#e2662f'); disc(x + w + 9, y - 7, 2.4, '#fff'); c.fillStyle = '#33404f'; c.font = '700 9px system-ui'; c.textAlign = 'center'; c.fillText('GULLKRONAN', x + w * .5, y + 13); } });
  for (let x = 780; x < X1; x += 78) { box(x, -52, 6, 40, '#262b32'); box(x - 1, -55, 8, 5, SNOW); }

  /* ---- Etelä: laiturin tyvi, autot ja ruskea railo ---- */
  box(X0, 30, -78 - X0, Y1 - 30, '#e4eaf3'); box(-92, 30, 14, Y1 - 30, '#8d8078'); box(-78, 30, 16, Y1 - 30, '#8c7f68');
  for (let y = 40; y < Y1; y += 34) box(-92, y, 14, 1.5, 'rgba(50,40,40,.4)');
  const topCar = (x, y, a, L, B2, col, pickup) => {
    c.save(); c.translate(x, y); c.rotate(a);
    const r = (q, w, e, t, rad, f) => { c.fillStyle = f; rr(c, q, w, e, t, rad); c.fill(); };
    r(-L / 2 + 5, -B2 / 2 + 7, L, B2, 10, 'rgba(60,80,110,.35)');
    for (const s of [-.32, .3]) for (const q of [-1, 1]) r(L * s - 9, q * B2 / 2 - 4, 18, 8, 3, '#1b232c');
    r(-L / 2, -B2 / 2, L, B2, 10, col);
    if (pickup) { r(-L / 2 + 6, -B2 / 2 + 6, L * .4, B2 - 12, 3, '#dfe6ee'); r(-L * .06, -B2 / 2 + 4, L * .28, B2 - 8, 6, '#1b232c'); r(-L * .02, -B2 / 2 + 7, L * .16, B2 - 14, 4, col); }
    else { r(-L * .3, -B2 / 2 + 4, L * .56, B2 - 8, 8, '#243140'); r(-L * .2, -B2 / 2 + 6, L * .32, B2 - 12, 6, SNOW); }
    disc(L / 2 - 4, -B2 / 2 + 8, 3, LIT); disc(L / 2 - 4, B2 / 2 - 8, 3, LIT); c.restore();
  };
  topCar(-190, 150, .06, 150, 64, '#2a3138', true); topCar(-200, 262, -.05, 122, 58, '#f4f6f7'); topCar(-190, 366, .04, 112, 54, '#86a9d6'); topCar(-205, 640, -.04, 120, 56, '#6b5f57');
  // ylösalaisin käännetty punainen vene
  c.save(); c.translate(-178, 500); c.rotate(-.12); oval(6, 9, 92, 26, 'rgba(60,80,110,.35)'); oval(0, 0, 92, 25, '#b9322c'); oval(0, -3, 84, 17, '#d5453a'); line(-88, -3, 88, -3, '#8f221e', 3); oval(-20, -9, 40, 6, SNOW); c.restore();

  /* ---- Pohjoinen: avoin jää ---- */
  for (let i = 0; i < 16; i++) oval(1668 + i * 11, 660 - i * 22 + (i % 2) * 9, 4, 6, 'rgba(110,130,160,.5)');

  /* ---- Laituri ja sen reuna ---- */
  const pierY = H + 172, pierB = pierY + 215, pierX = 1690;
  box(X0, pierY, pierX - X0, 215, '#dce3ec'); box(X0, pierY, pierX - X0, 14, '#857a72'); box(X0, pierB, pierX - X0, 14, '#6f665f');
  for (let x = Math.floor(X0 / 40) * 40; x < pierX; x += 40) box(x, pierY, 1.5, 14, 'rgba(50,40,40,.45)');
  for (let i = 0; i < 26; i++) { const x = rand(X0, pierX - 60), y = rand(pierY + 24, pierB - 20); oval(x, y, rand(20, 54), rand(5, 12), 'rgba(166,118,108,.5)'); }
  for (let x = 60; x < pierX; x += 270) { oval(x + 2, pierY + 22, 9, 5, 'rgba(60,80,110,.4)'); box(x - 7, pierY + 5, 14, 15, '#e0a126'); oval(x, pierY + 5, 8, 4, SNOW); }
  topCar(420, pierY + 160, 0, 120, 56, '#4d7fae'); topCar(1180, pierY + 158, Math.PI, 120, 56, '#b8322f');
  box(700, pierY + 118, 150, 66, '#39444f'); box(694, pierY + 110, 162, 60, SNOW);

  /* ---- Purjelaivat. Paikallinen x: perä 0, keula L ---- */
  const ship = (o) => {
    c.save(); c.translate(o.x, o.y); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1);
    const L = o.L, D = o.D, m = D / 2;
    const hull = (dy, k, col) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(10, dy + D * .14); c.quadraticCurveTo(-8, dy + m, 10, dy + D * .86);
      c.quadraticCurveTo(L * .1, dy + D, L * .3, dy + D); c.lineTo(L * .62, dy + D);
      c.quadraticCurveTo(L * .88, dy + D * .97, L + k, dy + m); c.quadraticCurveTo(L * .88, dy + D * .03, L * .62, dy); c.lineTo(L * .3, dy); c.quadraticCurveTo(L * .1, dy, 10, dy + D * .14); c.fill();
    };
    c.save(); c.translate(10, 22); hull(24, 6, 'rgba(50,70,100,.35)'); c.restore();
    // jään puoleinen kylki kerroksittain vesirajasta partaaseen
    const S = 40; for (let i = 0; i <= S; i++) { const t = i / S; hull(i, -14 + t * 18, (o.bands.find(b => t <= b[0]) || o.bands[o.bands.length - 1])[1]); }
    hull(S, 4, o.rail); c.save(); c.translate(L * .012, S + 5); c.scale(.976, (D - 10) / D); hull(0, 2, o.deck); c.clip();
    for (let y = 6; y < D; y += 6) box(-20, y, L + 40, 1, 'rgba(60,34,16,.35)');
    for (let i = 0; i < 16; i++) oval(rand(20, L), rand(0, D), rand(12, 40), rand(3, 9), 'rgba(240,245,250,.85)'); c.restore();
    const y0 = S + m, lean = o.lean;
    for (const d of o.house) d(L, y0, m);
    // keulapuu ja verkko
    const bx = L + o.sprit; poly([[L - 26, y0 - m * .5], [bx - 14, y0], [L - 26, y0 + m * .5]], 'rgba(60,66,60,.3)');
    c.save(); c.beginPath(); c.moveTo(L - 26, y0 - m * .5); c.lineTo(bx - 14, y0); c.lineTo(L - 26, y0 + m * .5); c.clip(); for (let q = -80; q < o.sprit + 80; q += 7) { line(L + q, y0 - m, L + q + 40, y0 + m, 'rgba(60,66,60,.6)', .8); line(L + q, y0 + m, L + q + 40, y0 - m, 'rgba(60,66,60,.6)', .8); } c.restore();
    line(L - 70, y0, bx, y0, o.spar, 7); line(L - 60, y0 - 2, bx - 10, y0 - 2, SNOW, 2); disc(bx, y0, 4, '#f3f5f5');
    // puomit ja käärityt purjeet
    const tips = o.masts.map(q => [q * L + lean * .12, y0 + lean]);
    o.masts.forEach((q, i) => {
      const x = q * L, end = i ? o.masts[i - 1] * L + 26 : o.boom;
      line(x - 8, y0 + 4, end, y0 + 4, o.spar, 6); line(x - 16, y0 - 1, end + 14, y0 - 1, '#d9ccb0', 9);
      for (let k = x - 26; k > end + 16; k -= 15) line(k, y0 - 6, k, y0 + 4, '#7d6e55', 1.5); line(x - 18, y0 - 4, end + 18, y0 - 4, SNOW, 2.5);
    });
    // vantit ja harukset
    const rope = 'rgba(24,28,34,.75)';
    o.masts.forEach((q, i) => {
      const x = q * L, [tx, ty] = tips[i];
      for (const e of [-1, 1]) for (const k of [-30, -18, -6]) line(x + k, y0 + e * (m - 5), tx * .72 + x * .28, y0 + (ty - y0) * .72, rope, 1.1);
      for (let r = 1; r < 6; r++) { const t = r / 8; line(x - 30 + (tx - x + 30) * t, y0 + m - 5 + (ty - y0 - m + 5) * t, x - 6 + (tx - x + 6) * t, y0 + m - 5 + (ty - y0 - m + 5) * t, rope, .9); }
      const nx = tips[i + 1] || [bx, y0]; line(tx, ty, nx[0], nx[1], rope, 1.2);
    });
    line(tips[tips.length - 1][0], tips[tips.length - 1][1] - lean * .3, L + o.sprit * .5, y0, rope, 1.2); line(tips[0][0], tips[0][1], 14, y0, rope, 1.2);
    // mastot kaatuvat katsojasta poispäin, koska kamera on jään yllä
    o.masts.forEach((q, i) => { const x = q * L, [tx, ty] = tips[i]; poly([[x - 6, y0], [x + 6, y0], [tx + 2, ty], [tx - 2, ty]], o.mast); line(x - 3, y0 + 4, tx - 1, ty, 'rgba(255,255,255,.45)', 1.6); disc(x, y0, 7, o.mast); const t = .62, sx = x + (tx - x) * t, sy = y0 + lean * t; line(sx - 15, sy, sx + 15, sy, o.mast, 3); disc(tx, ty, 3, o.tip); });
    c.restore();
    if (o.name) {
      const [nx, nw] = o.name.at; c.save(); c.translate(o.x + nx, o.y + 8);
      c.fillStyle = o.name.bg; rr(c, 0, 0, nw, 27, 7); c.fill(); c.strokeStyle = o.name.edge; c.lineWidth = 2; c.stroke();
      c.fillStyle = o.name.ink; c.font = '700 21px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.name.text, nw / 2, 14.5, nw - 14); c.restore(); c.textBaseline = 'alphabetic';
    }
  };
  const ring = (x, y) => { c.strokeStyle = '#e2662f'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x, y, 7, i * 1.57, i * 1.57 + .4); c.stroke(); } };
  const wheel = (x, y) => { c.strokeStyle = '#1b1e22'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10, 0, TAU); c.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; line(x - Math.cos(a) * 15, y - Math.sin(a) * 15, x + Math.cos(a) * 15, y + Math.sin(a) * 15, '#1b1e22', 2); } };
  const cabin = (x, y, w, h, wall, top) => { box(x + 4, y + 7, w, h, 'rgba(30,30,40,.4)'); box(x, y - 8, w, h + 8, wall); for (let q = x + 5; q < x + w - 9; q += 15) box(q, y - 6, 9, 7, rand() < .5 ? LIT : '#33404f'); box(x - 2, y + 2, w + 4, h - 2, top); box(x + 4, y + 5, w - 8, h - 10, SNOW); };
  // Jan Mayen: musta runko, kultaraita, valkoinen parras, lakattu perä, ruori perässä
  ship({ x: 40, y: H + 26, L: 650, D: 92, sprit: 96, lean: 128, boom: -46, masts: [.3, .54, .78], mast: '#23211f', tip: '#d9ccb0', spar: '#23211f', rail: '#eef1f2', deck: '#8d6542',
    bands: [[.62, '#171b20'], [.74, '#d8b24a'], [1, '#e9edf0']],
    house: [(L, y, m) => { poly([[12, y - m * .66], [2, y], [12, y + m * .66], [30, y + m * .72], [30, y - m * .72]], '#b8692f'); wheel(58, y - 2); }, (L, y) => cabin(L * .36, y - 26, 96, 48, '#eef1f2', '#c7ced3'), (L, y) => ring(L * .345, y - 24), (L, y) => box(L * .62, y - 14, 56, 28, '#5f4128')],
    name: { text: 'JAN MAYEN', at: [44, 150], bg: '#a85f2a', edge: '#e6c069', ink: '#fff3d0' } });
  // Valborg: musta pohja, valkoinen vyö, lakattu puukylki, puinen ohjaushytti perässä. Keula etelään.
  ship({ x: 1580, y: H + 22, flip: true, L: 640, D: 98, sprit: 104, lean: 132, boom: -40, masts: [.3, .55, .8], mast: '#9a5a30', tip: '#f3f5f5', spar: '#a8683a', rail: '#f3f5f5', deck: '#b07c48',
    bands: [[.42, '#171b20'], [.58, '#e6eaf0'], [.9, '#b06a32'], [1, '#f3f5f5']],
    house: [(L, y) => { poly([[34, y - 22], [48, y - 36], [112, y - 36], [128, y - 20], [128, y + 22], [112, y + 34], [48, y + 34], [34, y + 22]], '#8a5430'); for (const q of [46, 64, 82, 100]) box(q, y - 33, 13, 10, '#b9d3df'); poly([[40, y - 18], [52, y - 23], [110, y - 23], [122, y - 16], [122, y + 18], [108, y + 28], [52, y + 28], [40, y + 18]], '#c9a06c'); oval(80, y + 3, 32, 18, SNOW); }, (L, y) => ring(18, y - 14), (L, y) => cabin(L * .38, y - 22, 80, 42, '#eef1f2', '#b98a56'), (L, y) => box(L * .64, y - 14, 60, 28, '#6d4526')],
    name: { text: 'VALBORG · HELSINKI', at: [-250, 236], bg: '#f6f4ec', edge: '#3a3027', ink: '#2a2622' } });
  // Kuunari Kathrina laiturin pohjoispäässä
  ship({ x: 1702, y: pierB + 60, rot: -Math.PI / 2, L: 420, D: 84, sprit: 70, lean: 120, boom: -30, masts: [.36, .7], mast: '#8a5a34', tip: '#d9ccb0', spar: '#8a5a34', rail: '#e8dcc2', deck: '#9a6c40',
    bands: [[.6, '#2a2320'], [1, '#8b5a30']], house: [(L, y) => cabin(50, y - 20, 70, 38, '#a87443', '#c9a06c'), (L, y) => box(L * .5, y - 12, 44, 24, '#5f4128')] });
  // laiturin itäpuolen laiva näkyy vain, kun päti on pystyssä
  if (Y1 > pierB + 60) ship({ x: 330, y: pierB + 34, L: 600, D: 92, sprit: 90, lean: 126, boom: -40, masts: [.32, .56, .8], mast: '#8a5a34', tip: '#f3f5f5', spar: '#8a5a34', rail: '#e8dcc2', deck: '#a87443',
    bands: [[.5, '#3a2a20'], [.8, '#9a6232'], [1, '#e8dcc2']], house: [(L, y) => cabin(48, y - 24, 84, 44, '#a87443', '#c9a06c'), (L, y) => cabin(L * .4, y - 18, 64, 34, '#eef1f2', '#b98a56'), (L, y) => box(L * .64, y - 13, 54, 26, '#5f4128')] });
  // kiinnitysköydet
  c.strokeStyle = '#2a2622'; c.lineWidth = 2.5; for (const [a, b] of [[70, 110], [640, 600], [980, 1140], [1540, 1410]]) { c.beginPath(); c.moveTo(a, H + 150); c.quadraticCurveTo((a + b) / 2, pierY + 26, b, pierY + 10); c.stroke(); }

  /* ---- Lumivalli jään reunalla ---- */
  const bank = (o, r1, r2, col, dy) => {
    const per = 2 * (W - 2 * R) + 2 * (H - 2 * R) + TAU * R, n = Math.round(per / 8);
    for (let i = 0; i < n; i++) {
      let d = i / n * per, x, y; const k = R + o, sw = W - 2 * R, sh = H - 2 * R, q = R * Math.PI / 2;
      const arc = (cx, cy, a) => { x = cx + Math.cos(a) * k; y = cy + Math.sin(a) * k; };
      if (d < sw) { x = R + d; y = -o; } else if ((d -= sw) < q) arc(W - R, R, -Math.PI / 2 + d / R); else if ((d -= q) < sh) { x = W + o; y = R + d; } else if ((d -= sh) < q) arc(W - R, H - R, d / R); else if ((d -= q) < sw) { x = W - R - d; y = H + o; } else if ((d -= sw) < q) arc(R, H - R, Math.PI / 2 + d / R); else if ((d -= q) < sh) { x = -o; y = H - R - d; } else arc(R, R, Math.PI + (d - sh) / R);
      disc(x + rand(-3, 3), y + dy + rand(-3, 3), rand(r1, r2), col);
    }
  };
  bank(9, 9, 21, '#a9b8cd', 6); bank(10, 7, 20, '#d5dfec', 1); bank(11, 6, 17, '#eaf0f7', -2); bank(12, 3, 11, '#fbfdff', -6);

  /* ---- Pipolätkäjät vallilla ---- */
  const player = (x, y, jersey, band, hat, dir) => {
    oval(x, y, 12, 3.5, 'rgba(60,80,110,.4)');
    line(x + dir * 9, y - 26, x + dir * 24, y - 1, '#2a2622', 2.2); line(x + dir * 24, y - 1, x + dir * 33, y - 1, '#2a2622', 3.2);
    line(x - 4, y - 18, x - 5, y - 2, '#232a35', 6); line(x + 4, y - 18, x + 5, y - 2, '#232a35', 6); box(x - 10, y - 2, 9, 2, '#dfe6ee'); box(x + 1, y - 2, 9, 2, '#dfe6ee');
    c.fillStyle = jersey; rr(c, x - 10, y - 38, 20, 23, 6); c.fill(); box(x - 10, y - 25, 20, 4, band); line(x + dir * 7, y - 33, x + dir * 12, y - 24, jersey, 6);
    disc(x, y - 43, 6.5, '#e9bd98'); c.fillStyle = hat; c.beginPath(); c.arc(x, y - 44, 7, Math.PI, 0); c.fill(); box(x - 7.5, y - 46, 15, 3.5, '#fff'); disc(x, y - 52, 3.4, '#fff');
  };
  [[150, '#2a4fa0', '#fff', '#ffd23f', 1], [226, '#f4f6f7', '#2a4fa0', '#2a4fa0', -1], [372, '#c5322f', '#fff', '#c5322f', 1], [540, '#2a4fa0', '#fff', '#f0549b', -1], [668, '#e8772e', '#1c3f63', '#1c3f63', 1]].forEach(p => player(p[0], -14, p[1], p[2], p[3], p[4]));
  player(1652, 300, '#c5322f', '#fff', '#c5322f', 1); player(1742, 316, '#2a4fa0', '#fff', '#ffd23f', -1);
  // makkaragrilli
  oval(1698, 330, 18, 5, 'rgba(60,80,110,.4)'); for (const q of [-9, 0, 9]) line(1698 + q * .4, 308, 1698 + q, 330, '#23282e', 2); c.fillStyle = '#23282e'; c.beginPath(); c.arc(1698, 304, 15, 0, Math.PI); c.fill(); oval(1698, 304, 15, 5, '#c4532a'); for (const q of [-7, 0, 7]) line(1698 + q - 3, 305, 1698 + q + 3, 302, '#7a2f1a', 3); glow(1698, 296, 30, '255,150,70', .4);
  // lumikolat ja harjat
  for (const [x, y, a] of [[1660, 520, .3], [-30, 300, 1.2]]) { c.save(); c.translate(x, y); c.rotate(a); line(0, 0, 44, 0, '#2a2622', 3); box(-22, -15, 24, 30, '#23282e'); c.restore(); }
}

/* Luonnonjää: harmaanruskea, säröjä ja ikkunoiden heijastuksia */
function paintHalkoIce(c, W, H) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8b8478'); g.addColorStop(.4, '#75838b'); g.addColorStop(1, '#5f7280');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? 'rgba(168,160,136,.16)' : 'rgba(40,62,78,.13)'; c.beginPath(); c.ellipse(rnd(0, W), rnd(0, H), rnd(40, 170), rnd(12, 40), rnd(-.3, .3), 0, TAU); c.fill(); }
  for (let i = 0; i < 46; i++) { const x = rnd(0, W), l = rnd(60, 230), r = c.createLinearGradient(0, 0, 0, l); r.addColorStop(0, 'rgba(255,205,120,.42)'); r.addColorStop(1, 'rgba(255,205,120,0)'); c.fillStyle = r; c.fillRect(x, 0, rnd(5, 15), l); }
  for (let i = 0; i < 20; i++) { let x = rnd(0, W), y = rnd(0, H), a = rnd(0, TAU); c.strokeStyle = 'rgba(235,243,248,.5)'; c.lineWidth = rnd(1, 2.4); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += rnd(-.5, .5); x += Math.cos(a) * 34; y += Math.sin(a) * 34; c.lineTo(x, y); } c.stroke(); }
}
