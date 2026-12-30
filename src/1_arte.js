/* ===== 1. ARTE: todos os desenhos do jogo são feitos por código, em pixel art ===== */
const T = 32; // pixels de arte por bloco do mapa
function hash(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
function rng(seed) { let s = seed | 0; return function () { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const INK = '#2b1b1a';
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const g = v => clamp(Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)), 0, 255); return 'rgb(' + g(n >> 16) + ',' + g((n >> 8) & 255) + ',' + g(n & 255) + ')'; }

// cria um sprite: desenha, tira o borrado das bordas e aplica o contorno escuro
function mk(w, h, fn, noInk) {
  const c = cv(w, h), g = c.getContext('2d'); fn(g);
  const im = g.getImageData(0, 0, w, h), d = im.data, on = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { if (d[i * 4 + 3] >= 120) { on[i] = 1; d[i * 4 + 3] = 255; } else d[i * 4 + 3] = 0; }
  if (!noInk) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (on[i]) continue; if ((x && on[i - 1]) || (x < w - 1 && on[i + 1]) || (y && on[i - w]) || (y < h - 1 && on[i + w])) { d[i * 4] = 43; d[i * 4 + 1] = 27; d[i * 4 + 2] = 26; d[i * 4 + 3] = 255; } }
  g.putImageData(im, 0, 0); return c;
}
function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function E(g, x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
function PO(g, pts, c) { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
function L(g, x1, y1, x2, y2, c, w) { g.strokeStyle = c; g.lineWidth = w || 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function flip(c) { const o = cv(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; }

const SP = {}; // todos os sprites
const VERDE = ['#1d3a20', '#2a5226', '#3a6b2c', '#528336', '#739f43'];
const VERDE2 = ['#17352a', '#1f4a33', '#2b603c', '#3f7a45', '#5d9651'];
const FOLHA_BUSH = ['#2b4a1e', '#3e6426', '#577f2f', '#75993a', '#9bb552'];

function copa(g, cx, cy, rx, ry, pal, seed, n, r0) {
  const r = rng(seed), a = [];
  for (let i = 0; i < n; i++) { const an = r() * 6.283, q = Math.sqrt(r()); a.push([cx + Math.cos(an) * q * rx, cy + Math.sin(an) * q * ry, r0 + r() * r0 * .45]); }
  a.sort((p, q) => p[1] - q[1]);
  E(g, cx, cy, rx, ry, pal[1]);
  a.forEach(p => {
    const l = clamp(.62 - (p[1] - cy) / ry * .42 - (p[0] - cx) / rx * .22 + (r() - .5) * .25, 0, .99), k = 1 + Math.floor(l * 3);
    E(g, p[0], p[1] + 1.5, p[2], p[2] * .85, pal[Math.max(0, k - 1)]);
    E(g, p[0], p[1], p[2] - .6, p[2] * .76, pal[k]);
    E(g, p[0] - p[2] * .25, p[1] - p[2] * .28, p[2] * .5, p[2] * .34, pal[Math.min(4, k + 1)]);
    for (let j = 0; j < 4; j++) R(g, Math.round(p[0] + (r() - .5) * p[2] * 1.3), Math.round(p[1] + (r() - .5) * p[2]), 2, 1, pal[r() < .5 ? k - 1 : Math.min(4, k + 1)]);
  });
}
function tronco(g, x, top, bot, w, c) {
  PO(g, [x - w, top, x + w, top, x + w, bot - 7, x + w + 6, bot - 1, x + 2, bot - 2, x - 1, bot, x - 4, bot - 2, x - w - 6, bot - 1, x - w, bot - 7], c);
  PO(g, [x + w * .2, top, x + w, top, x + w, bot - 7, x + w + 6, bot - 1, x + w * .3, bot - 3], shade(c, -.3));
  for (let y = top; y < bot - 6; y += 5) { R(g, x - w + 1, y, 2, 3, shade(c, .22)); R(g, x, y + 2, 1, 4, shade(c, -.4)); }
}
function palma(g, x, y, len, an, pal) { // folha de palmeira
  const n = 9; for (let i = 0; i <= n; i++) { const t = i / n, px = x + Math.cos(an) * len * t, py = y + Math.sin(an) * len * .7 * t + t * t * len * .55; const s = (1 - Math.abs(t - .45)) * 7; L(g, px, py, px - 2, py + s, pal[2], 2); L(g, px, py, px + 3, py + s * .8, pal[3], 1.6); R(g, px, py, 2, 1, pal[4]); }
}
function telhadoPalha(g, w, y0, y1, cx, half) { // telhado de palha de duas águas, visto de frente
  PO(g, [cx, y0, cx + half, y1 - 6, cx + half - 2, y1 + 3, cx, y0 + 26, cx - half + 2, y1 + 3, cx - half, y1 - 6], '#c98f3e');
  const r = rng(w * 7 + y1);
  for (let i = 0; i < 240; i++) { const sx = r() < .5 ? -1 : 1, t = r(), u = r(); const x = cx + sx * half * t, yt = y0 + (y1 - 6 - y0) * t, yb = y0 + 26 + (y1 + 3 - y0 - 26) * t; const y = yt + (yb - yt) * u; const col = ['#e6b45c', '#f2c873', '#a8712e', '#d9a24b'][Math.floor(r() * 4)]; if (y + 5 < yb) L(g, x, y, x + sx * 1.5, y + 5, col, 1); }
  L(g, cx, y0 + 1, cx - half, y1 - 5, '#f6d58a', 1.5); L(g, cx, y0 + 1, cx + half, y1 - 5, '#dba850', 1.5);
  L(g, cx, y0 + 26, cx - half + 3, y1 + 2, '#7d4f22', 1.5); L(g, cx, y0 + 26, cx + half - 3, y1 + 2, '#6a411c', 1.5);
  R(g, cx - 3, y0 - 1, 6, 5, '#a8712e');
}
function tabuas(g, x, y, w, h, c) { R(g, x, y, w, h, c); for (let i = 0; i < h; i += 6) { R(g, x, y + i, w, 1, shade(c, .2)); R(g, x, y + i + 5, w, 1, shade(c, -.42)); const o = (i * 7) % 17; R(g, x + 6 + o, y + i, 1, 5, shade(c, -.35)); R(g, x + w - 9 - o, y + i, 1, 5, shade(c, -.35)); } }
function porta(g, x, y, w, h, c) { R(g, x - 2, y - 2, w + 4, h + 2, shade(c, -.35)); R(g, x, y, w, h, '#241615'); R(g, x + 1, y + 1, w - 2, 3, '#3a2320'); }
function janela(g, x, y, w, h, c) { R(g, x - 2, y - 2, w + 4, h + 4, c || '#f3ead6'); R(g, x, y, w, h, '#33566b'); R(g, x + 1, y + 1, w / 2 - 1, 2, '#8fc4d6'); R(g, x + w / 2 - .5, y, 1, h, c || '#f3ead6'); R(g, x - 3, y + h + 2, w + 6, 2, shade('#f3ead6', -.35)); }
function telhaBarro(g, x, y, w, h, c) { // telhado de barro
  PO(g, [x + 7, y, x + w - 7, y, x + w, y + h, x, y + h], c);
  for (let j = 0; j < h; j += 5) { const t = j / h, x0 = x + 7 - 7 * t, x1 = x + w - 7 + 7 * t; for (let i = x0; i < x1 - 3; i += 6) { R(g, i, y + j, 4, 4, shade(c, .13 - t * .12)); R(g, i + 4, y + j, 2, 4, shade(c, -.25)); R(g, i, y + j + 4, 6, 1, shade(c, -.4)); } }
  R(g, x + 6, y, w - 12, 3, shade(c, .3)); R(g, x, y + h - 1, w, 2, shade(c, -.5));
}
function casaCor(paredes, telha, letreiro, toldo) {
  return mk(100, 92, g => {
    R(g, 8, 44, 84, 46, paredes); R(g, 8, 44, 84, 5, shade(paredes, -.35)); R(g, 8, 80, 84, 10, shade(paredes, -.22)); R(g, 84, 44, 8, 46, shade(paredes, -.15));
    for (let i = 0; i < 30; i++) R(g, 10 + hash(i, 1, 3) * 78, 50 + hash(i, 2, 3) * 28, 3, 1, shade(paredes, hash(i, 4, 3) < .5 ? .15 : -.1));
    porta(g, 42, 62, 16, 28, '#6d4526'); R(g, 44, 64, 12, 26, '#7d5230'); R(g, 49, 64, 1, 26, '#54331b'); R(g, 53, 77, 2, 2, '#e8c867');
    janela(g, 18, 60, 14, 12); janela(g, 68, 60, 14, 12);
    telhaBarro(g, 2, 14, 96, 32, telha);
    if (letreiro) { R(g, 22, 40, 56, 13, '#3a2320'); R(g, 23, 41, 54, 11, '#f4e3b5'); g.fillStyle = '#7a2418'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText(letreiro, 50, 50); }
    if (toldo) for (let i = 0; i < 12; i++) R(g, 10 + i * 6.7, 54, 6.7, 7 + (i % 2), i % 2 ? '#fff3dc' : toldo);
  });
}
function pedra(g, x, y, s, c, seed) {
  const r = rng(seed); PO(g, [x - s, y, x - s * .8, y - s * .7, x - s * .2, y - s * 1.05, x + s * .55, y - s * .85, x + s, y - s * .2, x + s * .9, y + s * .15, x - s * .8, y + s * .2], c);
  PO(g, [x - s * .7, y - s * .6, x - s * .2, y - s * .95, x + s * .4, y - s * .75, x - s * .1, y - s * .4], shade(c, .3));
  PO(g, [x + s * .1, y - s * .35, x + s * .5, y - s * .78, x + s * .95, y - s * .2, x + s * .85, y + s * .12, x + s * .2, y + s * .12], shade(c, -.28));
  for (let i = 0; i < s; i++) R(g, x + (r() - .5) * s * 1.5, y - r() * s * .8, 2, 1, shade(c, r() < .5 ? .15 : -.2));
}
function minerio(cor) { return mk(40, 32, g => { pedra(g, 20, 26, 15, '#7b7a80', 9);[[12, 16], [20, 12], [26, 18], [16, 23], [29, 24], [21, 20]].forEach(p => { R(g, p[0], p[1], 4, 4, cor); R(g, p[0], p[1], 2, 1, shade(cor, .55)); R(g, p[0] + 1, p[1] + 3, 3, 1, shade(cor, -.4)); }); }); }

/* ---- personagens montáveis ---- */
const PELES = ['#f3cda5', '#e0ac7e', '#c68a5b', '#a0683f', '#7b4a2c', '#54311f'];
const CABELOS = ['#2a1c18', '#4b2d1c', '#8a5528', '#d9a441', '#a83c20', '#9a9a9a'];
const ROUPAS = ['#2f7f86', '#d9452f', '#f0b52e', '#3c5fb0', '#5b9a3c', '#8b4a9c', '#f2efe6', '#33323c', '#ec7fa0'];
const ESTILOS = ['Curto', 'Topete', 'Cacheado', 'Comprido', 'Rabo de cavalo', 'Careca'];
const CHAPEUS = ['Nenhum', 'Chapéu de palha', 'Boné', 'Capacete'];
const CORPOS = ['Adulto', 'Criança'];
function pessoa(o, dir, fr, pose) { // dir: 0 baixo, 1 lado, 2 cima. fr: 0..3. pose: 0 normal, 1 sentado, 2 batendo, 3 pescando
  return mk(44, 56, g => {
    const kid = o.b === 1, cx = 22, skin = PELES[o.p], hair = CABELOS[o.h], sh = ROUPAS[o.c], pt = ROUPAS[o.k], sd = shade(skin, -.2);
    const leg = kid ? 7 : 11, bod = kid ? 9 : 13, hw = kid ? 6 : 7.5, hr = kid ? 8 : 8.2;
    const sw = [0, 3, 0, -3][fr], bob = (fr & 1) ? 1 : 0, base = 53, sit = pose === 1;
    const by = base - (sit ? 6 : leg) - bod - bob, hy = by - hr + 2;
    // pernas
    if (!sit) {
      if (dir === 1) { [[-sw, -.25], [sw, 0]].forEach(q => { const lx = cx - 2 + q[0]; R(g, lx, base - leg - 1, 5, leg - 3, shade(pt, q[1])); R(g, lx + 1, base - 4 - (kid ? 0 : 1), 3, 4, shade(skin, q[1])); R(g, lx, base - 2, 7, 3, '#4a2c22'); }); }
      else { [[-1, sw], [1, -sw]].forEach(q => { const lx = q[0] < 0 ? cx - 6 : cx + 1, up = Math.max(0, q[1]); R(g, lx, base - leg - 1, 5, leg - 3 - up, pt); R(g, lx + .5, base - 4 - up, 4, 3, skin); R(g, lx - .5, base - 2 - up, 6, 3, '#4a2c22'); }); }
    } else if (dir === 1) { R(g, cx - 3, base - 8, 10, 5, pt); R(g, cx + 5, base - 6, 4, 7, skin); R(g, cx + 5, base - 1, 6, 3, '#4a2c22'); }
    else { R(g, cx - 8, base - 9, 5, 7, pt); R(g, cx + 3, base - 9, 5, 7, pt); R(g, cx - 8, base - 3, 5, 3, '#4a2c22'); R(g, cx + 3, base - 3, 5, 3, '#4a2c22'); }
    // corpo
    const bw = dir === 1 ? hw - 1.5 : hw;
    const arm = (x, sx, ang, back) => { const len = bod - 1, ex = x + Math.sin(ang) * len, ey = by + 2 + Math.cos(ang) * len; L(g, x, by + 3, x + (ex - x) * .5, by + 2 + (ey - by - 2) * .5, back ? shade(sh, -.3) : shade(sh, -.12), 4.5); L(g, x + (ex - x) * .5, by + 2 + (ey - by - 2) * .5, ex, ey, back ? sd : skin, 4); return [ex, ey]; };
    const at = pose === 2 ? [2.6, 1.9, 1.1, 1.9][fr] : pose === 3 ? 1.35 : sit ? .95 : 0;
    if (dir === 1) arm(cx, 1, at || -sw * .18, true);
    if (dir === 2 && at) arm(cx + bw, 1, at, true);
    g.fillStyle = sh; g.beginPath(); g.moveTo(cx - bw + 1, by); g.lineTo(cx + bw - 1, by); g.lineTo(cx + bw, by + bod); g.lineTo(cx - bw, by + bod); g.closePath(); g.fill();
    R(g, cx - bw, by + bod - 3, bw * 2, 3, shade(sh, -.25)); R(g, cx + bw - 3, by + 1, 3, bod - 1, shade(sh, -.18)); R(g, cx - bw + 1, by + 1, 2, bod - 4, shade(sh, .22));
    if (dir === 0) { R(g, cx - 2.5, by, 5, 3, skin); if (o.h % 2) R(g, cx - 4, by + bod * .5, 8, 2, shade(sh, .5)); }
    let hand;
    if (dir === 1) hand = arm(cx + 1, 1, at || sw * .18, false);
    else { arm(cx - bw - .5, -1, -.12 + (at ? -.1 : sw * .04)); if (dir === 0 || !at) hand = arm(cx + bw + .5, 1, at || .12 + sw * .04); }
    // cabeça
    const wide = dir === 1 ? hr - .6 : hr;
    if (o.e === 3 && dir !== 2) { R(g, cx - wide - 1, hy - 1, dir === 1 ? 8 : wide * 2 + 2, hr + 8, shade(hair, -.2)); }
    if (o.e === 4 && dir === 1) { E(g, cx - wide - 2, hy + 3, 3.5, 6, hair); }
    E(g, cx, hy, wide, hr - .4, skin); E(g, cx + 2, hy + 4, wide - 3, hr - 5.5, sd); E(g, cx - .8, hy + 2.6, wide - 1.6, hr - 3.6, skin);
    if (dir === 1) { E(g, cx - 1.5, hy + 1.5, 1.8, 2.2, sd); }
    // rosto
    if (dir === 0) { R(g, cx - 5, hy, 2, 3, '#20130f'); R(g, cx + 3, hy, 2, 3, '#20130f'); R(g, cx - 5, hy, 1, 1, '#fff'); R(g, cx + 3, hy, 1, 1, '#fff'); R(g, cx - 1.5, hy + 5, 3, 1, shade(skin, -.45)); R(g, cx - 7, hy + 3, 2, 1, '#e08a70'); R(g, cx + 5, hy + 3, 2, 1, '#e08a70'); if (o.f) { R(g, cx - 4, hy + 3.4, 8, 2, hair); } }
    if (dir === 1) { R(g, cx + 3, hy, 2, 3, '#20130f'); R(g, cx + 3, hy, 1, 1, '#fff'); R(g, cx + 3.5, hy + 5, 3, 1, shade(skin, -.45)); R(g, cx + wide - .5, hy + 2, 2, 2, skin); if (o.f) R(g, cx + 2, hy + 3.4, 6, 2, hair); }
    // cabelo
    const hh = shade(hair, .25), top = hy - hr;
    if (o.e !== 5) {
      if (dir === 2) { E(g, cx, hy - .5, wide + .6, hr + (o.e === 3 ? 0 : -.4), hair); if (o.e === 3) R(g, cx - wide, hy, wide * 2, hr + 7, hair); if (o.e === 4) { R(g, cx - 1.5, hy + 1, 4, 3, '#d9452f'); E(g, cx, hy + 8, 3.2, 6, shade(hair, -.15)); } R(g, cx - 4, top + 3, 5, 1, hh); }
      else {
        g.save(); g.beginPath(); g.rect(0, 0, 44, hy - (dir === 0 ? 1.5 : 1)); g.clip(); E(g, cx - (dir === 1 ? .6 : 0), hy - .5, wide + .8, hr + .4, hair); g.restore();
        if (dir === 0) { R(g, cx - wide - .5, hy - 3, 2, 5, hair); R(g, cx + wide - 1.5, hy - 3, 2, 5, hair); }
        else R(g, cx - wide - .5, hy - 3, 4, 7, hair);
        R(g, cx - 4, top + 2, 6, 1, hh);
        if (o.e === 1) PO(g, [cx - 5, top + 3, cx - 1, top - 4, cx + 4, top - 2, cx + 6, top + 4], hair);
      }
      if (o.e === 2) for (let i = 0; i < 8; i++) { const a = Math.PI + i / 7 * Math.PI; E(g, cx + Math.cos(a) * (wide - .5), hy - 1 + Math.sin(a) * (hr - 1), 3.2, 3.2, i % 2 ? hair : shade(hair, .13)); }
    }
    if (o.t === 1) { E(g, cx, top + 5, 13.5, 3.2, '#d8ab58'); E(g, cx, top + 5.8, 13, 2, '#a87a35'); E(g, cx, top + 4.4, 13, 2.2, '#e9c377'); g.fillStyle = '#e2b765'; g.beginPath(); g.ellipse(cx, top + 4, 7.5, 7, 0, Math.PI, 0); g.fill(); R(g, cx - 7.5, top + 2, 15, 2, '#8c3b24'); R(g, cx - 4, top - 1, 4, 1, '#f7dda0'); }
    if (o.t === 2) { const cc = ROUPAS[(o.c + 1) % 6]; g.fillStyle = cc; g.beginPath(); g.ellipse(cx, top + 5, wide + 1, 6.5, 0, Math.PI, 0); g.fill(); if (dir === 0) R(g, cx - 7, top + 4.5, 14, 3, shade(cc, -.3)); if (dir === 1) R(g, cx + 2, top + 4.5, 12, 2.5, shade(cc, -.3)); R(g, cx - 4, top, 4, 1, shade(cc, .4)); }
    if (o.t === 3) { const cc = ROUPAS[(o.c + 3) % 8]; g.fillStyle = cc; g.beginPath(); g.ellipse(cx, hy - 1.5, wide + 2, hr + 1, 0, Math.PI, 0); g.fill(); if (dir === 2) E(g, cx, hy, wide + 2, hr + 1, cc); if (dir === 1) R(g, cx - wide - 1.5, hy - 3, 5, 7, cc); R(g, cx - 1, top - 1, 3, dir === 2 ? 14 : 6, '#fff3dc'); }
    // ferramentas
    if (pose === 2 && hand) { const a = at + .1, ex = hand[0] + Math.sin(a) * 11, ey = hand[1] + Math.cos(a) * 11; L(g, hand[0], hand[1], ex, ey, '#8a5a30', 2.5); L(g, ex - Math.cos(a) * 5, ey + Math.sin(a) * 5, ex + Math.cos(a) * 5, ey - Math.sin(a) * 5, '#b9c4cc', 3); }
    if (pose === 3 && hand) L(g, hand[0], hand[1], hand[0] + 9, hand[1] - 12, '#a9793f', 1.5);
  });
}
const pessoaCache = {};
function spPessoa(o, d, fr, pose) { // d: 0 baixo 1 direita 2 cima 3 esquerda
  const k = [o.b, o.p, o.h, o.e, o.c, o.k, o.t, o.f ? 1 : 0, d, fr, pose].join();
  if (!pessoaCache[k]) pessoaCache[k] = d === 3 ? flip(spPessoa(o, 1, fr, pose)) : pessoa(o, d, fr, pose);
  return pessoaCache[k];
}

/* ---- veículos: [baixo, direita, cima, esquerda] ---- */
function roda(g, x, y, r, fina) { E(g, x, y, r, r, '#2a2a30'); E(g, x, y, r - (fina ? 1.6 : 2.6), r - (fina ? 1.6 : 2.6), fina ? '#8f8a80' : '#9aa1a8'); if (fina) { L(g, x - r + 2, y, x + r - 2, y, '#d8d8d0', .8); L(g, x, y - r + 2, x, y + r - 2, '#d8d8d0', .8); } E(g, x, y, 1.6, 1.6, '#2a2a30'); }
function moto(c) {
  const lado = mk(64, 44, g => { roda(g, 14, 32, 9); roda(g, 50, 32, 9); L(g, 14, 32, 26, 24, '#777d85', 3); PO(g, [22, 22, 40, 20, 40, 32, 26, 34], '#4a4d55'); R(g, 28, 27, 8, 6, '#a9b0b6'); R(g, 6, 34, 20, 3, '#b9c0c6'); L(g, 50, 32, 43, 14, '#b9c0c6', 3); PO(g, [30, 14, 42, 13, 45, 20, 32, 23], c); PO(g, [30, 14, 42, 13, 43, 15, 31, 17], shade(c, .4)); PO(g, [9, 17, 30, 17, 30, 22, 14, 22], '#26262c'); PO(g, [5, 20, 14, 17, 18, 22, 8, 24], c); PO(g, [42, 22, 58, 22, 60, 26, 46, 24], c); L(g, 43, 14, 38, 9, '#33343a', 2.5); E(g, 47, 15, 3, 3.5, '#fff0b0'); });
  const fr = mk(32, 48, g => { R(g, 13, 30, 7, 16, '#2a2a30'); R(g, 14, 30, 2, 15, '#4a4a52'); PO(g, [9, 16, 23, 16, 21, 32, 11, 32], c); R(g, 11, 17, 3, 12, shade(c, .35)); L(g, 3, 14, 29, 14, '#33343a', 3); E(g, 16, 22, 4.5, 4.5, '#fff0b0'); E(g, 15, 21, 2, 2, '#fff'); });
  const tr = mk(32, 48, g => { R(g, 13, 30, 7, 16, '#2a2a30'); PO(g, [10, 18, 22, 18, 21, 33, 11, 33], c); R(g, 11, 14, 10, 14, '#26262c'); R(g, 13, 28, 6, 3, '#ff4030'); L(g, 3, 13, 29, 13, '#33343a', 3); R(g, 21, 32, 4, 8, '#b9c0c6'); });
  return [fr, lado, tr, flip(lado)];
}
function bike(c) {
  const lado = mk(60, 42, g => { roda(g, 13, 30, 9.5, 1); roda(g, 46, 30, 9.5, 1); L(g, 13, 30, 22, 16, c, 2.5); L(g, 22, 16, 41, 15, c, 2.5); L(g, 27, 30, 41, 15, c, 2.5); L(g, 22, 16, 27, 30, c, 2.5); L(g, 13, 30, 27, 30, c, 2); L(g, 46, 30, 40, 10, '#b9c0c6', 2.5); L(g, 40, 10, 45, 8, '#33343a', 2.5); R(g, 17, 12, 10, 3, '#26262c'); E(g, 27, 30, 3, 3, '#d8d8d0'); });
  const fr = mk(28, 44, g => { R(g, 12, 24, 4, 19, '#2a2a30'); R(g, 12, 14, 4, 14, c); L(g, 3, 13, 25, 13, '#33343a', 2.5); E(g, 14, 17, 2.5, 2.5, '#fff0b0'); });
  return [fr, lado, fr, flip(lado)];
}
function barco(c, motor) {
  const lado = mk(100, 40, g => { PO(g, [4, 12, 14, 18, 84, 18, 97, 9, 88, 30, 78, 36, 20, 36, 10, 30], c); PO(g, [10, 27, 91, 25, 88, 30, 78, 36, 20, 36, 10, 30], shade(c, -.3)); L(g, 5, 13, 14, 19, '#f3e4c0', 2); L(g, 14, 19, 84, 19, '#f3e4c0', 2.5); L(g, 84, 19, 96, 10, '#f3e4c0', 2); R(g, 28, 20, 6, 4, '#7a4d28'); R(g, 58, 20, 6, 4, '#7a4d28'); if (motor) { R(g, 6, 5, 11, 9, '#d9452f'); R(g, 7, 6, 9, 2, '#ff8a70'); L(g, 8, 14, 1, 32, '#777d85', 3); } });
  const v = up => mk(44, 84, g => { PO(g, up ? [22, 3, 34, 20, 37, 44, 34, 78, 10, 78, 7, 44, 10, 20] : [22, 81, 34, 64, 37, 40, 34, 6, 10, 6, 7, 40, 10, 64], c); PO(g, up ? [22, 10, 30, 22, 33, 44, 30, 74, 14, 74, 11, 44, 14, 22] : [22, 74, 30, 62, 33, 40, 30, 10, 14, 10, 11, 40, 14, 62], shade(c, -.45)); R(g, 11, up ? 34 : 24, 22, 5, '#b98148'); R(g, 11, up ? 56 : 46, 22, 5, '#b98148'); L(g, 10, 22, 8, 44, '#f3e4c0', 1.5); L(g, 34, 22, 36, 44, '#f3e4c0', 1.5); if (motor) R(g, 16, up ? 70 : 2, 12, 11, '#d9452f'); });
  return [v(0), lado, v(1), flip(lado)];
}

/* ---- bichos: olham para a direita, 2 quadros ---- */
function passaro(corpo, peito, cab, bico, rabo, gr) { const k = gr ? 1.5 : 1; return [0, 1].map(f => mk(34, 28, g => { const x = 16, y = 18; if (rabo) PO(g, [x - 5 * k, y - 1, x - 13 * k, y + (gr ? 7 : 2), x - 11 * k, y + (gr ? 9 : 5), x - 3, y + 3], rabo); L(g, x, y + 3, x, y + 8, '#6d4a2a', 1); L(g, x + 3, y + 3, x + 3, y + 8, '#6d4a2a', 1); E(g, x, y, 6 * k, 4.6 * k, corpo); E(g, x + 2, y + 1.6, 4 * k, 3 * k, peito); E(g, x + 5 * k, y - 4 * k, 3.6 * k, 3.4 * k, cab); if (bico === 'T') { PO(g, [x + 11, y - 9, x + 17, y - 8, x + 18, y - 3, x + 11, y - 4], '#f59a23'); R(g, x + 16, y - 5, 2, 3, '#222'); } else PO(g, [x + 8 * k, y - 5 * k, x + 12 * k, y - 3.4 * k, x + 8 * k, y - 2.6 * k], bico); R(g, x + 6 * k, y - 5 * k, 1.6, 1.6, '#111'); if (f) PO(g, [x - 4 * k, y - 1, x + 3, y - 2, x - 3 * k, y - 13], shade('#888888', -.2)), PO(g, [x - 3 * k, y - 2, x + 2, y - 2, x - 2 * k, y - 11], corpo); else E(g, x - 2, y, 4 * k, 2.6 * k, shade(corpo[0] === '#' ? corpo : '#555555', -.25)); })); }
function quadrupede(w, h, fn) { return [0, 1].map(f => mk(w, h, g => fn(g, f ? 2 : 0))); }
const BICHOS = { // nome, onde vive, velocidade, tipo
  bemtevi: { n: 'Bem-te-vi', av: 1, v: 5, r: 20 }, sabia: { n: 'Sabiá', av: 1, v: 5, r: 20 }, curio: { n: 'Curió', av: 1, v: 5, r: 30 }, pipira: { n: 'Pipira-vermelha', av: 1, v: 5, r: 30 }, tucano: { n: 'Tucano', av: 1, v: 5, r: 60, raro: 1 }, arara: { n: 'Arara-canindé', av: 1, v: 6, r: 80, raro: 1 },
  galinha: { n: 'Galinha', v: 1.6, mao: 1 }, cutia: { n: 'Cutia', v: 4.5, r: 40, medo: 1 }, tatu: { n: 'Tatu', v: 2, r: 45, medo: 1 }, capivara: { n: 'Capivara', v: 1.4, r: 60 }, preguica: { n: 'Preguiça', v: .3, r: 90, raro: 1 }, boi: { n: 'Boi nelore', v: .9 }, jacare: { n: 'Jacaré', v: 2, agua: 1 }, cachorro: { n: 'Caramelo', v: 2.4 }
};
const PEIXES = { piaba: ['Piaba', 4, .3], pacu: ['Pacu', 9, .25], piranha: ['Piranha', 12, .15], tucunare: ['Tucunaré', 20, .14], tambaqui: ['Tambaqui', 28, .09], surubim: ['Surubim', 40, .05], pirarucu: ['Pirarucu', 90, .02] };

function criaArte() {
  SP.mang = [1, 2].map(s => mk(92, 104, g => { tronco(g, 46, 62, 102, 6, '#5d3a26'); copa(g, 46, 40, 36, 32, VERDE, s * 77, 70, 8); if (s === 2) for (let i = 0; i < 9; i++) E(g, 20 + hash(i, 1, 5) * 52, 28 + hash(i, 2, 5) * 34, 2.6, 3.2, '#f0a02c'); }));
  SP.cast = [mk(104, 150, g => { tronco(g, 52, 56, 148, 6.5, '#6e4f3a'); L(g, 52, 70, 34, 48, '#6e4f3a', 5); L(g, 52, 66, 72, 46, '#5a4030', 5); copa(g, 52, 34, 46, 24, VERDE2, 31, 74, 8); copa(g, 30, 48, 22, 12, VERDE2, 33, 22, 6.5); copa(g, 76, 47, 20, 11, VERDE2, 34, 20, 6.5); })];
  SP.acai = [mk(84, 122, g => { [[-9, 40, -3], [3, 28, 2], [10, 46, 6]].forEach((q, k) => { const x = 42 + q[0], tx = 42 + q[0] * 1.6; L(g, x * .5 + 21, 119, tx, q[1], '#8b7355', 4); L(g, x * .5 + 20, 118, tx - 1, q[1], '#b39a78', 1.4);[-2.9, -2.4, -1.9, -1.2, -.7, -.2].forEach(a => palma(g, tx, q[1], 21, a, VERDE)); for (let i = 0; i < 9; i++) E(g, tx - 4 + hash(i, k, 8) * 8, q[1] + 4 + hash(k, i, 9) * 8, 1.8, 1.8, i % 3 ? '#3b1f4a' : '#6a3d80'); }); })];
  SP.mato = [mk(44, 36, g => { copa(g, 22, 22, 17, 11, FOLHA_BUSH, 5, 26, 5); for (let i = 0; i < 9; i++) L(g, 8 + i * 3.5, 30, 5 + i * 4.2, 12 + hash(i, 3, 1) * 8, i % 2 ? '#c9b95c' : '#93a945', 1.6); })];
  SP.toco = [mk(28, 22, g => { R(g, 8, 8, 12, 11, '#5d3a26'); R(g, 15, 8, 5, 11, '#452a1c'); L(g, 6, 19, 22, 19, '#5d3a26', 2.5); E(g, 14, 8, 6.2, 3.6, '#d3a56a'); E(g, 14, 8, 3.4, 1.8, '#a87a45'); })];
  SP.pedra = [3, 4].map(s => mk(42, 34, g => { pedra(g, 22, 28, s * 4 + 1, '#86868e', s); if (s === 3) pedra(g, 10, 30, 6, '#77777f', 2); }));
  SP.cascalho = [mk(28, 14, g => { pedra(g, 8, 10, 4, '#86868e', 1); pedra(g, 18, 11, 5, '#77777f', 2); })];
  SP.ferro = [minerio('#b5532c')]; SP.cobre = [minerio('#3fa58c')]; SP.ouro = [minerio('#f4c430')];
  const palhoca = mk(108, 112, g => { tabuas(g, 18, 62, 72, 46, '#74472b'); PO(g, [54, 22, 94, 66, 14, 66], '#5f3922'); for (let i = 0; i < 6; i++) L(g, 32 + i * 9, 62, 42 + i * 5, 46, '#472a19', 1); R(g, 17, 60, 6, 48, '#8a5835'); R(g, 85, 60, 6, 48, '#6a4025'); R(g, 18, 64, 72, 4, '#8a5835'); porta(g, 43, 74, 22, 34, '#8a5835'); telhadoPalha(g, 108, 4, 66, 54, 50); });
  SP.palhoca = [palhoca];
  SP.palafita = [mk(116, 118, g => { [16, 40, 72, 96].forEach(x => { R(g, x, 88, 5, 28, '#5a3a24'); R(g, x, 88, 2, 28, '#7d5534'); }); tabuas(g, 12, 52, 92, 40, '#4f8fa0'); R(g, 6, 90, 104, 6, '#a0703f'); R(g, 6, 95, 104, 2, '#5a3a24'); porta(g, 49, 62, 18, 28, '#f3ead6'); janela(g, 20, 64, 16, 12); janela(g, 80, 64, 16, 12); telhaBarro(g, 4, 14, 108, 40, '#a4492c'); for (let i = 0; i < 4; i++) R(g, 50, 97 + i * 5, 16, 3, '#a0703f'); })];
  SP.casa = [['#e9b949', '#b5532c'], ['#7fb5a5', '#a4492c'], ['#e58f77', '#8f3f28'], ['#f0e6cf', '#b5532c'], ['#86a7cf', '#a4492c'], ['#c9d388', '#96452a']].map(a => casaCor(a[0], a[1]));
  SP.loja = [casaCor('#f0e6cf', '#a4492c', 'MERCADO', '#d9452f'), casaCor('#9db4bd', '#55585f', 'OFICINA', '#3c5fb0'), casaCor('#cfe0b8', '#4d7a3c', 'BICHOS', '#5b9a3c'), casaCor('#f2dfb0', '#8f3f28', 'ESCOLA'), casaCor('#8fd0c8', '#a4492c', 'PORTO', '#f0b52e')];
  SP.igreja = [mk(112, 158, g => { const p = '#f5edda'; R(g, 10, 82, 92, 74, p); R(g, 10, 144, 92, 12, '#4f7fb0'); R(g, 94, 82, 8, 74, shade(p, -.15)); PO(g, [6, 84, 56, 48, 106, 84], '#4f7fb0'); PO(g, [16, 82, 56, 54, 96, 82], p); R(g, 40, 34, 32, 60, p); R(g, 66, 34, 6, 25, shade(p, -.15)); R(g, 38, 58, 36, 4, '#4f7fb0'); PO(g, [36, 36, 56, 10, 76, 36], '#b5532c'); PO(g, [56, 10, 76, 36, 60, 36], '#8f3f28'); R(g, 55, 1, 3, 11, '#6d4526'); R(g, 52, 4, 9, 2, '#6d4526'); R(g, 50, 42, 12, 14, '#3a2320'); E(g, 56, 51, 4, 4, '#d9a441'); g.fillStyle = '#4f7fb0'; g.beginPath(); g.arc(56, 122, 15, Math.PI, 0); g.rect(41, 122, 30, 34); g.fill(); g.fillStyle = '#6d4526'; g.beginPath(); g.arc(56, 124, 11, Math.PI, 0); g.rect(45, 124, 22, 32); g.fill(); R(g, 55, 114, 2, 42, '#4a2c18'); janela(g, 20, 106, 11, 18, '#4f7fb0'); janela(g, 81, 106, 11, 18, '#4f7fb0'); E(g, 56, 76, 6, 6, '#4f7fb0'); E(g, 56, 76, 4, 4, '#f0b52e'); })];
  SP.museu = [mk(146, 108, g => { const p = '#eebf5a'; R(g, 6, 34, 134, 72, p); R(g, 132, 34, 8, 72, shade(p, -.15)); R(g, 2, 28, 142, 8, '#fff3dc'); R(g, 2, 35, 142, 2, shade(p, -.4)); for (let i = 0; i < 12; i++) { R(g, 6 + i * 11.4, 18, 6, 11, '#fff3dc'); } R(g, 4, 16, 138, 4, '#fff3dc'); R(g, 6, 70, 134, 4, '#fff3dc');[14, 40, 94, 120].forEach(x => { janela(g, x, 44, 12, 18); janela(g, x, 80, 12, 16); }); janela(g, 67, 44, 12, 18); porta(g, 62, 78, 22, 28, '#fff3dc'); R(g, 64, 80, 18, 26, '#3f6e4a'); R(g, 72, 80, 2, 26, '#2a4d33'); R(g, 6, 100, 56, 6, shade(p, -.3)); R(g, 84, 100, 56, 6, shade(p, -.3)); })];
  SP.mina = [mk(110, 84, g => { for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI, rr = 34 + (i % 3) * 7; pedra(g, 55 + Math.cos(a) * rr * 1.1, 78 + Math.sin(a) * rr * 1.35, 11, i % 2 ? '#7d7b80' : '#6c6a70', i); } pedra(g, 14, 80, 13, '#86868e', 3); pedra(g, 97, 80, 12, '#75757c', 4); R(g, 34, 42, 42, 42, '#1b1214'); R(g, 32, 40, 7, 44, '#8a5835'); R(g, 71, 40, 7, 44, '#6a4025'); R(g, 28, 34, 54, 9, '#9a6338'); R(g, 28, 34, 54, 2, '#c08850'); R(g, 28, 42, 54, 2, '#4a2c18'); })];
  SP.vagao = [mk(44, 40, g => { PO(g, [4, 12, 40, 12, 36, 30, 8, 30], '#5d6068'); PO(g, [4, 12, 40, 12, 39, 15, 5, 15], '#8d929b'); E(g, 14, 11, 7, 5, '#33333a'); E(g, 24, 9, 8, 6, '#44444c'); E(g, 33, 11, 5, 4, '#33333a'); roda(g, 13, 33, 5); roda(g, 31, 33, 5); })];
  SP.fogueira = [0, 1, 2].map(f => mk(44, 48, g => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; pedra(g, 22 + Math.cos(a) * 15, 39 + Math.sin(a) * 6, 5, i % 2 ? '#86868e' : '#6c6a70', i); } L(g, 12, 40, 32, 34, '#5d3a26', 4); L(g, 32, 40, 12, 34, '#74472b', 4); const s = [0, 2, -2][f]; PO(g, [12, 36, 14, 24, 18 + s, 18, 22 + s, 6, 27, 18, 31, 25, 32, 36], '#e8541f'); PO(g, [15, 36, 18, 26, 22 - s, 15, 27, 26, 29, 36], '#ff9a2b'); PO(g, [18, 36, 21, 28, 23, 24, 26, 36], '#ffe27a'); }));
  SP.cerca = [mk(36, 34, g => { R(g, 1, 13, 34, 5, '#8a5835'); R(g, 1, 17, 34, 1, '#4a2c18'); R(g, 1, 23, 34, 5, '#7a4c2d'); R(g, 1, 27, 34, 1, '#4a2c18');[4, 25].forEach(x => { R(g, x, 6, 7, 26, '#9a6338'); R(g, x + 5, 7, 2, 25, '#5d3a26'); E(g, x + 3.5, 6, 3.6, 2.4, '#c08850'); }); })];
  SP.galinheiro = [mk(104, 92, g => { [14, 84].forEach(x => R(g, x, 76, 6, 14, '#5d3a26')); tabuas(g, 10, 42, 84, 38, '#a5673a'); R(g, 16, 50, 34, 24, '#3a2320'); for (let i = 0; i < 6; i++) { L(g, 16 + i * 6.8, 50, 16 + i * 6.8, 74, '#d8d0b8', .8); L(g, 16, 50 + i * 4.8, 50, 50 + i * 4.8, '#d8d0b8', .8); } R(g, 62, 54, 16, 24, '#241615'); PO(g, [62, 78, 78, 78, 84, 91, 56, 91], '#c08850'); for (let i = 0; i < 4; i++) R(g, 60 - i, 80 + i * 3, 20 + i * 2, 1, '#6a4025'); telhaBarro(g, 3, 12, 98, 32, '#b5532c'); })];
  SP.viveiro = [mk(72, 80, g => { R(g, 6, 20, 60, 56, '#8fb7a4'); R(g, 6, 58, 60, 18, '#c9a86a'); L(g, 10, 44, 62, 40, '#6d4526', 3); L(g, 22, 58, 26, 26, '#5d3a26', 3); copa(g, 28, 28, 12, 7, VERDE, 8, 14, 4); PO(g, [2, 22, 36, 4, 70, 22], '#4d7a3c'); PO(g, [2, 22, 36, 4, 38, 8, 10, 23], '#739f43');[4, 64].forEach(x => R(g, x, 20, 5, 58, '#8a5835')); R(g, 4, 74, 65, 5, '#6a4025'); }), mk(72, 80, g => { for (let i = 0; i < 9; i++) R(g, 10 + i * 6.5, 22, 1, 53, '#e9e2cc'); for (let i = 0; i < 7; i++) R(g, 8, 26 + i * 7, 56, 1, '#cfc7ae'); }, 1)];
  const arap = up => mk(44, 38, g => { if (up) L(g, 32, 34, 30, 14, '#c08850', 2.5); g.save(); if (up) { g.translate(6, 34); g.rotate(-.42); g.translate(-6, -34); } for (let i = 0; i < 6; i++) { R(g, 6 + i * 2.6, 32 - i * 4, 32 - i * 5.2, 3, i % 2 ? '#c08850' : '#9a6338'); R(g, 6 + i * 2.6, 34 - i * 4, 32 - i * 5.2, 1, '#5d3a26'); } g.restore(); if (up)[[20, 34], [24, 35], [17, 36]].forEach(p => R(g, p[0], p[1], 2, 2, '#f4c430')); });
  SP.arapuca = [arap(1), arap(0)];
  const gai = up => mk(52, 42, g => { R(g, 5, 14, 42, 25, '#4a3a2a'); for (let i = 0; i < 8; i++) R(g, 5 + i * 5.7, 12, 2, 27, '#a9b0b6'); R(g, 4, 11, 44, 4, '#8a5835'); R(g, 4, 37, 44, 4, '#6a4025'); R(g, 4, 11, 4, 30, '#8a5835'); if (up) { R(g, 40, 14, 8, 24, '#4a3a2a'); R(g, 40, 1, 9, 12, '#9a6338'); } else R(g, 40, 13, 9, 26, '#9a6338'); });
  SP.gaiola = [gai(1), gai(0)];
  const horta = (fn) => [0, 1, 2].map(s => mk(68, 72, g => { R(g, 3, 30, 62, 40, '#6b4128'); for (let j = 0; j < 4; j++) { R(g, 3, 32 + j * 10, 62, 5, '#7f5033'); R(g, 3, 37 + j * 10, 62, 2, '#4a2b1a'); } for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) fn(g, 11 + i * 15, 46 + j * 19, s, i + j * 4); }));
  SP.tomate = horta((g, x, y, s, n) => { copa(g, x, y - 4 - s * 2, 4 + s * 1.5, 4 + s * 2, FOLHA_BUSH, n + 1, 7 + s * 3, 3); if (s === 2) [[-3, -3], [3, -7], [2, 0]].forEach(p => { E(g, x + p[0], y + p[1], 3, 3, '#d8351f'); R(g, x + p[0] - 1, y + p[1] - 2, 1, 1, '#ffb09a'); }); });
  SP.milho = horta((g, x, y, s) => { const h = 8 + s * 11; L(g, x, y, x, y - h, '#5b9a3c', 2); for (let i = 0; i < 2 + s; i++) { L(g, x, y - 3 - i * 6, x - 6, y - 9 - i * 6, '#739f43', 2); L(g, x, y - 5 - i * 6, x + 6, y - 11 - i * 6, '#528336', 2); } if (s === 2) { E(g, x + 3, y - 15, 2.6, 5, '#f4c430'); R(g, x + 2, y - 18, 1, 5, '#fff0a0'); L(g, x, y - h, x - 2, y - h - 4, '#d9a24b', 2); } });
  SP.mandioca = horta((g, x, y, s) => { const h = 7 + s * 7; L(g, x, y, x, y - h, '#8a5a40', 2); for (let i = 0; i < 6; i++) { const a = Math.PI + i / 5 * Math.PI; L(g, x, y - h, x + Math.cos(a) * (4 + s * 2), y - h + Math.sin(a) * (3 + s * 2) + 2, i % 2 ? '#528336' : '#739f43', 2.4); } if (s === 2) L(g, x - 4, y + 2, x + 4, y + 1, '#c9a07a', 3); });
  SP.poste = [mk(24, 82, g => { R(g, 10, 18, 4, 62, '#8d8f94'); R(g, 12, 18, 2, 62, '#64666c'); R(g, 7, 76, 10, 5, '#64666c'); E(g, 12, 12, 6.5, 7, '#ffeeb0'); E(g, 10, 10, 2.5, 3, '#fff'); R(g, 5, 4, 14, 3, '#4a4d55'); R(g, 7, 18, 10, 2, '#4a4d55'); })];
  SP.placa = [mk(46, 40, g => { R(g, 20, 18, 5, 20, '#6a4025'); R(g, 3, 5, 40, 17, '#a5673a'); R(g, 3, 5, 40, 2, '#c98f5a'); R(g, 3, 20, 40, 2, '#5d3a26'); R(g, 8, 10, 26, 2, '#3a2320'); R(g, 8, 14, 18, 2, '#3a2320'); })];
  SP.banco = [mk(44, 26, g => { R(g, 4, 6, 36, 5, '#b98148'); R(g, 4, 13, 36, 6, '#a5673a'); R(g, 4, 18, 36, 1, '#5d3a26'); R(g, 7, 18, 4, 7, '#4a4d55'); R(g, 33, 18, 4, 7, '#4a4d55'); })];
  SP.banca = [mk(76, 66, g => { R(g, 8, 18, 4, 46, '#8a5835'); R(g, 64, 18, 4, 46, '#8a5835'); tabuas(g, 6, 42, 64, 21, '#a5673a'); for (let i = 0; i < 6; i++) { const x = 12 + i * 10; E(g, x, 41, 4.5, 3.5, ['#3b1f4a', '#d8351f', '#f0a02c', '#5b9a3c', '#f4c430', '#6d4526'][i]); E(g, x + 2, 39, 3, 2.5, ['#6a3d80', '#ff6a4a', '#ffc860', '#8fc050', '#fff0a0', '#8a5a30'][i]); } for (let i = 0; i < 8; i++) PO(g, [6 + i * 8, 6, 14 + i * 8, 6, 15 + i * 8, 22, 5 + i * 8, 22], i % 2 ? '#fff3dc' : '#7a3a94'); })];
  SP.guarda = [mk(58, 62, g => { R(g, 27, 18, 4, 42, '#e9e2cc'); g.fillStyle = '#d9452f'; g.beginPath(); g.ellipse(29, 24, 26, 20, 0, Math.PI, 0); g.fill();[0, 2].forEach(i => { g.fillStyle = '#fff3dc'; g.beginPath(); g.moveTo(29, 4); g.lineTo(9 + i * 13, 24); g.lineTo(18 + i * 13, 24); g.closePath(); g.fill(); }); R(g, 3, 24, 52, 2, '#a83020'); })];
  SP.trem = [mk(52, 128, g => { R(g, 6, 8, 40, 116, '#2f6d5b'); R(g, 6, 8, 40, 6, '#f0b52e'); R(g, 10, 16, 32, 14, '#26343a'); R(g, 11, 17, 14, 4, '#8fc4d6'); R(g, 6, 34, 40, 5, '#f0b52e'); R(g, 14, 44, 24, 70, '#24564a'); for (let i = 0; i < 6; i++) R(g, 16, 48 + i * 11, 20, 5, '#1a4038'); R(g, 6, 8, 3, 116, '#4f9a84'); R(g, 43, 8, 3, 116, '#1d4a3f'); }), mk(52, 96, g => { R(g, 7, 3, 38, 88, '#6d5040'); R(g, 11, 7, 30, 80, '#7d3018'); for (let i = 0; i < 90; i++) R(g, 12 + hash(i, 1, 2) * 26, 8 + hash(i, 2, 2) * 76, 3, 2, ['#a04526', '#5d2412', '#b85a34'][i % 3]); R(g, 7, 3, 3, 88, '#947260'); R(g, 23, 91, 6, 5, '#33343a'); })];
  SP.onda = [0, 1, 2].map(f => mk(30, 8, g => { const s = f; L(g, 2 + s, 6, 9, 6, '#a9d3e8', 1.4); L(g, 9, 6, 13, 3, '#c9e7f3', 1.4); L(g, 13, 3, 17, 6, '#c9e7f3', 1.4); L(g, 17, 6, 27 - s, 6, '#a9d3e8', 1.4); }, 1));
  SP.boia = [mk(9, 9, g => { E(g, 4.5, 4.5, 3, 3, '#e8301f'); R(g, 3, 5, 4, 2, '#fff'); })];
  SP.moto0 = moto('#d9452f'); SP.moto1 = moto('#3c5fb0'); SP.moto2 = moto('#f0b52e');
  SP.bike0 = bike('#5b9a3c'); SP.bike1 = bike('#ec7fa0'); SP.canoa0 = barco('#9a6338'); SP.rabeta0 = barco('#3f8f9c', 1);
  SP.bemtevi = passaro('#7a5b34', '#f7d32f', '#2e2a28', '#222222', '#7a5b34'); SP.sabia = passaro('#7a5f48', '#d9762f', '#7a5f48', '#d9c04a', '#6a4f3a'); SP.curio = passaro('#26262c', '#8c3b1f', '#1e1e24', '#1a1a1a', '#26262c'); SP.pipira = passaro('#a81f2c', '#7d1420', '#a81f2c', '#dcdcdc', '#3a1015'); SP.tucano = passaro('#22222a', '#f6f1e4', '#22222a', 'T', '#22222a', 1); SP.arara = passaro('#2f7fd0', '#f4b82a', '#3f9a5a', '#222222', '#2f63b0', 1);
  SP.galinha = quadrupede(30, 28, (g, f) => { L(g, 13, 20, 12 + f, 26, '#e0a030', 1.6); L(g, 17, 20, 18 - f, 26, '#e0a030', 1.6); PO(g, [4, 8, 10, 14, 8, 18, 3, 13], '#8f3f1c'); E(g, 14, 16, 8, 6, '#b5562a'); E(g, 12, 16, 5, 3.4, '#8f3f1c'); E(g, 21, 9 + f / 2, 4, 5, '#c9713a'); PO(g, [24, 9 + f / 2, 28, 11 + f / 2, 24, 12 + f / 2], '#f0b52e'); R(g, 19, 3 + f / 2, 5, 3, '#d8261a'); R(g, 22, 8 + f / 2, 2, 2, '#111'); });
  SP.cutia = quadrupede(40, 28, (g, f) => { [10, 26].forEach((x, i) => { L(g, x, 18, x + (i ? f : -f), 26, '#5a3318', 2.4); L(g, x + 4, 18, x + 4 - (i ? f : -f), 26, '#44250f', 2.4); }); E(g, 17, 15, 13, 7.5, '#9a5a2a'); E(g, 13, 12, 8, 3.5, '#b87238'); E(g, 31, 11, 6, 5, '#9a5a2a'); E(g, 28, 6, 2, 3, '#7a4520'); R(g, 33, 9, 2, 2, '#111'); });
  SP.tatu = quadrupede(40, 24, (g, f) => { L(g, 3, 19, 9, 15, '#8d7a68', 2.4); [12, 24].forEach(x => { R(g, x + f, 17, 3, 6, '#6d5a4a'); }); E(g, 18, 14, 12, 8, '#a08c78'); for (let i = 0; i < 5; i++) L(g, 11 + i * 3.6, 7 + Math.abs(i - 2), 11 + i * 3.6, 20, '#6d5a4a', 1.2); PO(g, [28, 11, 38, 17, 28, 19], '#b8a28c'); R(g, 31, 13, 2, 2, '#111'); E(g, 28, 9, 1.8, 3, '#8d7a68'); });
  SP.capivara = quadrupede(56, 38, (g, f) => { [12, 36].forEach((x, i) => { R(g, x + (i ? f : -f), 25, 5, 11, '#6b4526'); R(g, x + 6 - (i ? f : -f), 25, 5, 11, '#54351c'); }); E(g, 24, 20, 20, 11, '#9a6a3c'); E(g, 20, 15, 14, 5, '#b3824e'); PO(g, [36, 8, 50, 8, 54, 12, 54, 21, 38, 24], '#a37242'); R(g, 48, 13, 6, 8, '#7a5230'); R(g, 43, 11, 2, 2, '#111'); E(g, 38, 7, 2.6, 2.6, '#7a5230'); });
  SP.preguica = quadrupede(40, 30, (g, f) => { L(g, 10, 18, 5 - f, 27, '#8d7a5c', 4); L(g, 26, 18, 33 + f, 27, '#8d7a5c', 4); E(g, 18, 16, 12, 8, '#a08c6a'); E(g, 15, 13, 7, 4, '#b8a580'); E(g, 30, 13, 7, 6.5, '#d8c8a4'); E(g, 32, 13, 4, 2, '#5a4430'); R(g, 32, 12, 2, 2, '#111'); R(g, 34, 16, 3, 1, '#5a4430'); });
  SP.boi = quadrupede(70, 50, (g, f) => { [16, 46].forEach((x, i) => { R(g, x + (i ? f : -f), 32, 5, 16, '#cfc8ba'); R(g, x + 7 - (i ? f : -f), 32, 5, 16, '#aaa396'); }); L(g, 8, 20, 5, 36, '#cfc8ba', 2); E(g, 5, 37, 2, 3, '#444'); R(g, 10, 16, 44, 20, '#ece6da'); E(g, 12, 25, 6, 10, '#ece6da'); E(g, 44, 14, 8, 6, '#f6f1e8'); E(g, 30, 34, 18, 4, '#cfc8ba'); PO(g, [50, 12, 62, 11, 67, 22, 63, 27, 52, 24], '#f2ece0'); E(g, 65, 24, 3.6, 3.6, '#5a4a44'); R(g, 59, 15, 2, 3, '#111'); L(g, 54, 11, 52, 4, '#b8a88a', 2.5); E(g, 51, 15, 4, 2.4, '#d8cfc0'); });
  SP.jacare = quadrupede(72, 24, (g, f) => { PO(g, [2, 14 + f, 20, 9, 46, 8, 48, 18, 20, 19], '#4f6b32'); for (let i = 0; i < 9; i++) PO(g, [6 + i * 4.6, 11, 8.5 + i * 4.6, 5 + (i < 3 ? 2 : 0), 11 + i * 4.6, 11], '#3a5226'); PO(g, [44, 7, 52, 7, 70, 12, 70, 15, 46, 18], '#5d7c3c'); R(g, 52, 15, 17, 2, '#e9e2cc'); E(g, 50, 7, 3, 3, '#5d7c3c'); R(g, 49, 6, 2, 2, '#f4c430'); });
  SP.cachorro = quadrupede(44, 34, (g, f) => { [11, 27].forEach((x, i) => { R(g, x + (i ? f : -f), 20, 3, 12, '#c98a45'); R(g, x + 5 - (i ? f : -f), 20, 3, 12, '#a56c30'); }); L(g, 9, 16, 3, 7 + f, '#d99a50', 3); R(g, 8, 13, 26, 10, '#d99a50'); R(g, 8, 20, 26, 3, '#b87a38'); PO(g, [29, 5, 37, 5, 43, 11, 41, 15, 30, 16], '#e0a55c'); R(g, 41, 10, 3, 2, '#222'); R(g, 36, 8, 2, 2, '#111'); PO(g, [28, 4, 32, 5, 29, 12], '#a56c30'); });
  // ícones dos itens
  const ic = (k, fn) => SP['i_' + k] = [mk(24, 24, fn)];
  ic('grana', g => { E(g, 12, 13, 9, 9, '#c98a1f'); E(g, 12, 12, 9, 8.6, '#f4c430'); E(g, 12, 12, 6, 5.6, '#ffe27a'); g.fillStyle = '#9a6510'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText('$', 12, 15.5); });
  ic('madeira', g => { [[4, 15], [12, 15], [8, 9]].forEach(p => { R(g, p[0], p[1] - 3, 10, 6, '#8a5835'); E(g, p[0], p[1], 3, 3, '#d3a56a'); E(g, p[0], p[1], 1.4, 1.4, '#a87a45'); }); });
  ic('palha', g => { for (let i = 0; i < 7; i++) L(g, 12 + (i - 3) * 1.2, 20, 12 + (i - 3) * 3, 4 + Math.abs(i - 3), i % 2 ? '#e6b45c' : '#c98f3e', 2); R(g, 8, 13, 8, 3, '#8c3b24'); });
  ic('pedra', g => pedra(g, 12, 18, 9, '#86868e', 4)); ic('ferro', g => pedra(g, 12, 18, 9, '#b5532c', 4)); ic('cobre', g => pedra(g, 12, 18, 9, '#3fa58c', 4)); ic('ouro', g => pedra(g, 12, 18, 9, '#f4c430', 4));
  ic('acai', g => { for (let i = 0; i < 12; i++) E(g, 6 + hash(i, 1, 1) * 12, 8 + hash(i, 2, 1) * 11, 3, 3, i % 3 ? '#3b1f4a' : '#7a4a94'); L(g, 12, 6, 12, 2, '#739f43', 2); });
  ic('castanha', g => { E(g, 12, 13, 8, 7, '#6d4526'); E(g, 10, 11, 5, 3, '#9a6a3c'); R(g, 11, 4, 3, 3, '#4a2c18'); }); ic('manga', g => { E(g, 12, 13, 7, 8, '#f0a02c'); E(g, 9, 11, 3, 4, '#f7c860'); E(g, 15, 16, 3, 4, '#d9562a'); L(g, 12, 5, 15, 2, '#5b9a3c', 2); });
  ic('ovo', g => { E(g, 12, 13, 6.5, 8.5, '#f3e4cc'); E(g, 10, 10, 2.5, 3.5, '#ffffff'); }); ic('tomate', g => { E(g, 12, 14, 8, 7, '#d8351f'); E(g, 9, 12, 2, 2, '#ffb09a'); L(g, 9, 6, 15, 7, '#5b9a3c', 2.5); });
  ic('milho', g => { PO(g, [6, 21, 5, 11, 12, 20, 19, 11, 18, 21], '#5b9a3c'); E(g, 12, 11, 4, 9, '#f4c430'); for (let i = 0; i < 5; i++) R(g, 9, 5 + i * 3, 6, 1, '#d9a024'); }); ic('mandioca', g => { L(g, 5, 6, 18, 18, '#8a5a40', 6); L(g, 6, 5, 16, 14, '#b07f5c', 2); L(g, 16, 5, 9, 19, '#7a4c34', 5); });
  ic('motor', g => { R(g, 5, 4, 14, 10, '#d9452f'); R(g, 6, 5, 12, 2, '#ff8a70'); R(g, 9, 14, 5, 7, '#777d85'); });
  Object.keys(PEIXES).forEach((k, i) => { const c = ['#c9d3d8', '#8d8f94', '#a83c30', '#c9b03a', '#4f5a4a', '#a9a08c', '#7d4a3c'][i]; ic(k, g => { PO(g, [2, 6, 8, 12, 2, 18], shade(c, -.25)); E(g, 13, 12, 8, i === 1 || i === 4 ? 6.5 : 4.6, c); E(g, 13, 14, 6, 2.4, shade(c, .45)); if (i === 3 || i === 5) for (let j = 0; j < 3; j++) R(g, 9 + j * 4, 8, 2, 6, '#33343a'); R(g, 18, 10, 2, 2, '#111'); }); });
  Object.keys(BICHOS).forEach(k => { const s = SP[k][0], q = Math.min(24 / s.width, 24 / s.height, 1), c = cv(24, 24), g = c.getContext('2d'); g.drawImage(s, 12 - s.width * q / 2, 12 - s.height * q / 2, s.width * q, s.height * q); SP['i_' + k] = [c]; });
}
