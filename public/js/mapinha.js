/* Mapinha do canto, coordenadas, mapa grande e lugares marcados.
   O desenho da terra fica em `base`, feito aos poucos em ladrilhos de T blocos (o do lugar onde se está é refeito sempre, para mostrar o que foi construído).
   As marcas são de cada pessoa: ficam no aparelho, em sv_marcas_<sala>: [{x, z, t: tipo, n: nome, g: 1 se está guiando}]. */
import { W, NAT, PECAS, VILA } from './config.js';
import { M, alt, viaC, doce, enxuto, mata, natEm, clamp, comodo, achaChao } from './mundo.js';
import { medeVia, ponto } from './estrada.js';
import { lugar, tamLoja } from './loja.js';
import { J, eu, livre } from './jogo.js';
import * as C from './cena.js';
import { som } from './som.js';
const T = 32, NT = W / T, MAR = '#1c5a86'; let D = null, Q = 4, base = null, bg = null, feito = null, falta = 0, mundoV = null, vez = 0, tela = null, tg = null, zoom = 34;
export const TIPOS = { casa: ['Casa', '#e0562f'], tesouro: ['Tesouro', '#e5a91f'], pesca: ['Pesca', '#2f86c9'], bicho: ['Bicho', '#8a5a34'], perigo: ['Perigo', '#b3202c'], lugar: ['Lugar', '#7a4bb0'] };

/* ---- marcas ---- */
let marcas = [], sala = null; const grava = () => D.guarda.set('marcas_' + J.sala, marcas);
function carregaM() { if (sala === J.sala) return; sala = J.sala; const l = D.guarda.get('marcas_' + sala); marcas = Array.isArray(l) ? l.filter(m => m && isFinite(m.x + m.z) && TIPOS[m.t]) : []; }
const longe = m => Math.hypot(m.x - eu.x, m.z - eu.z);
function guiar(m) { const l = m.g; for (const q of marcas) delete q.g; if (!l) m.g = 1; grava(); }

/* ---- desenho da terra ---- */
const mix = (a, b, t) => a + (b - a) * t, mc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const RASO = [116, 196, 200], FUNDO = [28, 90, 134], RASOD = [122, 176, 150], FUNDOD = [44, 104, 112], AREIA = [235, 217, 168], CAMPO = [150, 188, 98], ALTO = [188, 190, 130], MATA = [70, 122, 62], TERRA = [150, 110, 76];
const MARGEM = T + 1, gM = new Float32Array(MARGEM * MARGEM), gD = new Float32Array(MARGEM * MARGEM), bil = (g, x, z) => { const a = Math.min(T - 1, x | 0), b = Math.min(T - 1, z | 0), u = x - a, v = z - b, i = b * MARGEM + a; return (g[i] * (1 - u) + g[i + 1] * u) * (1 - v) + (g[i + MARGEM] * (1 - u) + g[i + MARGEM + 1] * u) * v; };
let hs = null, img = null;
function ladrilho(tx, tz) {
  const X0 = tx * T, Z0 = tz * T, n = T * Q, L = n + 2, S = M.S, g = bg; if (!hs || hs.length !== L * L) { hs = new Float32Array(L * L); img = g.createImageData(n, n); }
  for (let b = 0; b < L; b++) for (let a = 0; a < L; a++) hs[b * L + a] = alt(X0 + (a - .5) / Q, Z0 + (b - .5) / Q);
  for (let b = 0; b < MARGEM; b++) for (let a = 0; a < MARGEM; a++) { const x = Math.min(W - 1, X0 + a), z = Math.min(W - 1, Z0 + b), h = alt(x, z); gM[b * MARGEM + a] = h > .8 ? mata(x, z) : 0; gD[b * MARGEM + a] = h < .4 && doce(x, z) ? 1 : 0; }
  const d = img.data; for (let b = 0, o = 0; b < n; b++) for (let a = 0; a < n; a++, o += 4) {
    const i = (b + 1) * L + a + 1, h = hs[i], x = a / Q, z = b / Q; let k;
    if (h < 0 && !enxuto(X0 + x, Z0 + z)) { const q = bil(gD, x, z), t = sm(-h / 2.6); k = mc(mc(RASO, FUNDO, t), mc(RASOD, FUNDOD, t), q); if (h > -.14) k = mc(k, [238, 247, 244], .75 * (1 + h / .14)); }
    else { k = h < 0 ? TERRA : mc(AREIA, CAMPO, sm((h - .74) / .2)); if (h > .8) k = mc(mc(k, ALTO, sm((h - 3) / 8) * .8), MATA, sm((bil(gM, x, z) - .25) / .45) * .85); const s = clamp((hs[i + 1] - hs[i - 1] + hs[i + L] - hs[i - L]) * Q * .17, -.3, .3), r = ((Math.imul((X0 * Q + a) * 73 ^ (Z0 * Q + b) * 151, 2654435761) >>> 24) / 255 - .5) * .05, f = 1 + s + r; k = [k[0] * f, k[1] * f, k[2] * f]; }
    d[o] = k[0]; d[o + 1] = k[1]; d[o + 2] = k[2]; d[o + 3] = 255;
  }
  g.putImageData(img, X0 * Q, Z0 * Q); g.save(); g.beginPath(); g.rect(X0 * Q, Z0 * Q, n, n); g.clip(); g.scale(Q, Q);
  const x0 = Math.max(0, X0 - 3), z0 = Math.max(0, Z0 - 3), x1 = Math.min(W - 1, X0 + T + 2), z1 = Math.min(W - 1, Z0 + T + 2), cada = f => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) f(z * W + x, x, z); };
  cada((i, x, z) => { if (S.sol[i] > 1) { g.fillStyle = '#8a5b38'; g.fillRect(x, z, 1.03, 1.03); } if (S.pl[i]) { g.fillStyle = '#4f9a36'; g.beginPath(); g.arc(x + .5, z + .5, .36, 0, 7); g.fill(); } });
  // ruas: contorno, pista e faixa
  const V = []; for (const id in S.vias) { const v = S.vias[id], m = v[1] / 2 + 1 + Math.abs(v[6] || 0) * medeVia(v).L * .5; if (Math.min(v[2], v[4]) - m > X0 + T || Math.max(v[2], v[4]) + m < X0 || Math.min(v[3], v[5]) - m > Z0 + T || Math.max(v[3], v[5]) + m < Z0) continue; V.push(v); } V.sort((a, b) => a[0] - b[0]);
  const risca = v => { const c = v[6] ? Math.max(8, Math.ceil(medeVia(v).L / 2)) : 1; g.beginPath(); for (let k = 0; k <= c; k++) { const p = ponto(v, k / c); g[k ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.stroke(); };
  g.lineCap = 'round'; g.lineJoin = 'round'; for (const v of V) { g.lineWidth = v[1] + .7; g.strokeStyle = ['', '#8d6a4266', '#8a5a34', '#dcd8cc', '#f0ece0'][v[0]]; risca(v); } for (const v of V) { g.lineWidth = Math.max(.9, v[1] - .3); g.strokeStyle = ['', '#c39a68', '#c08a58', '#5b5f68', '#72767f'][v[0]]; risca(v); } g.lineCap = 'butt'; for (const v of V) if (v[0] > 2 && v[1] > 3) { g.lineWidth = .32; g.strokeStyle = '#f2c94c'; g.setLineDash([1.6, 1.5]); risca(v); } g.setLineDash([]);
  // construções: sombra, piso ou telhado e luz na beirada
  const teto = i => S.piso[i] && S.piso[i].k !== 'canteiro' ? comodo[i] > 0 ? 2 : 1 : 0; g.fillStyle = '#0000003d'; cada((i, x, z) => { if (teto(i) === 2 || S.blo[i]) g.fillRect(x + .55, z + .65, 1, 1); }); cada((i, x, z) => { const k = teto(i); if (!k) return; g.fillStyle = k === 1 ? '#cdb089' : (x + z) & 1 ? '#c25c3c' : '#bb5636'; g.fillRect(x, z, 1.03, 1.03); if (k === 2) { g.fillStyle = '#ffd9b8aa'; if (teto(i - 1) < 2) g.fillRect(x, z, .22, 1); if (teto(i - W) < 2) g.fillRect(x, z, 1, .22); g.fillStyle = '#5a2415aa'; if (teto(i + 1) < 2) g.fillRect(x + .8, z, .22, 1); if (teto(i + W) < 2) g.fillRect(x, z + .8, 1, .22); } });
  cada((i, x, z) => { const q = S.blo[i]; if (q && q.length) { g.fillStyle = q.some(b => b[1] === 'ponte') ? '#b98d5e' : '#a7a29a'; g.fillRect(x, z, 1.03, 1.03); } const o = S.obj[i], p = o && PECAS[o.k]; if (p && p.pisc) { const gi = (o.r || 0) & 1, w = (gi ? p.h : p.w) || 1, h = (gi ? p.w : p.h) || 1; g.fillStyle = '#f1eee4'; g.fillRect(x, z, w, h); g.fillStyle = '#4cb9dd'; g.fillRect(x + .6, z + .6, w - 1.2, h - 1.2); } });
  const l = lugar(); if (l) { const [w, h] = tamLoja(l[2] || 0); g.fillStyle = '#0000003d'; g.fillRect(l[0] + .8, l[1] + .9, w, h); g.fillStyle = '#3f78ad'; g.fillRect(l[0], l[1], w, h); g.strokeStyle = '#e9f1f7'; g.lineWidth = .4; g.strokeRect(l[0] + .2, l[1] + .2, w - .4, h - .4); }
  // árvores e pedras
  cada((i, x, z) => { const q = natEm(i); if (!q) return; const N = NAT[q.k]; if (N.min) { g.fillStyle = q.k === 'ferroN' ? '#a06a52' : '#8f9294'; g.beginPath(); g.arc(x + .5, z + .5, .62, 0, 7); g.fill(); return; } if (!N.tomba) return; const r = Math.min(2.4, N.raio * .62), p = q.k === 'coqueiro' || q.k === 'bananeira' || q.k === 'acaizeiro', c = (i * 7919 >> 3) % 3; g.fillStyle = '#12301a40'; g.beginPath(); g.arc(x + .9, z + 1, r, 0, 7); g.fill(); g.fillStyle = p ? ['#7fae4a', '#76a645', '#88b552'][c] : ['#3f7f3c', '#47893f', '#387537'][c]; g.beginPath(); g.arc(x + .5, z + .5, r, 0, 7); g.fill(); g.fillStyle = p ? '#a5cc6a99' : '#6fac5599'; g.beginPath(); g.arc(x + .5 - r * .28, z + .5 - r * .3, r * .5, 0, 7); g.fill(); });
  g.restore();
}
function terra(tempoMax) { // desenha o que falta, do mais perto para o mais longe
  if (!base) { Q = C.tv.l ? 2 : 4; base = document.createElement('canvas'); base.width = base.height = W * Q; bg = base.getContext('2d'); }
  if (mundoV !== M.S) { mundoV = M.S; feito = new Uint8Array(NT * NT); falta = NT * NT; J.mp.clear(); bg.fillStyle = MAR; bg.fillRect(0, 0, W * Q, W * Q); }
  const t0 = performance.now(), ex = eu.x / T - .5, ez = eu.z / T - .5; if (falta) { do { let m = -1, d = 1e9; for (let i = 0; i < NT * NT; i++) if (!feito[i]) { const q = (i % NT - ex) ** 2 + ((i / NT | 0) - ez) ** 2; if (q < d) { d = q; m = i; } } feito[m] = 1; falta--; ladrilho(m % NT, m / NT | 0); } while (falta && performance.now() - t0 < tempoMax); return; }
  if (++vez % 9 || !J.mp.size) return; if (J.mp.has(-1)) { J.mp.clear(); feito.fill(0); falta = NT * NT; return; } let m = null, d = 1e9; for (const i of J.mp) { const q = (i % NT - ex) ** 2 + ((i / NT | 0) - ez) ** 2; if (q < d) { d = q; m = i; } } J.mp.delete(m); ladrilho(m % NT, m / NT | 0);
}

/* ---- desenhos por cima ---- */
function seta(g, x, y, s, ang) { g.save(); g.translate(x, y); g.rotate(-ang); g.scale(s, s); g.beginPath(); g.moveTo(0, 9); g.lineTo(6.4, -7); g.lineTo(0, -3.6); g.lineTo(-6.4, -7); g.closePath(); g.lineJoin = 'round'; g.shadowColor = '#0009'; g.shadowBlur = 5 * s; g.lineWidth = 3.4; g.strokeStyle = '#fff'; g.stroke(); g.shadowBlur = 0; g.fillStyle = '#e8402f'; g.fill(); g.beginPath(); g.moveTo(0, 9); g.lineTo(6.4, -7); g.lineTo(0, -3.6); g.fillStyle = '#b92a1d'; g.fill(); g.restore(); }
function sinal(g, t) { // símbolo branco, numa caixa de -5 a 5
  g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 1.9; g.lineCap = g.lineJoin = 'round'; g.beginPath(); const c = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); };
  if (t === 'casa') { g.moveTo(-5, 0); g.lineTo(0, -4.6); g.lineTo(5, 0); g.lineTo(3.4, 0); g.lineTo(3.4, 4); g.lineTo(-3.4, 4); g.lineTo(-3.4, 0); g.fill(); } else if (t === 'tesouro') { g.moveTo(-3.2, -3.2); g.lineTo(3.2, 3.2); g.moveTo(3.2, -3.2); g.lineTo(-3.2, 3.2); g.stroke(); } else if (t === 'pesca') { g.ellipse(-1, 0, 3.7, 2.4, 0, 0, 7); g.moveTo(1.8, 0); g.lineTo(5, -2.6); g.lineTo(5, 2.6); g.fill(); } else if (t === 'bicho') { c(0, 1.8, 2.4); c(-3.6, -.8, 1.15); c(-1.4, -3, 1.2); c(1.4, -3, 1.2); c(3.6, -.8, 1.15); g.fill(); } else if (t === 'perigo') { g.moveTo(0, -4); g.lineTo(0, .8); g.stroke(); g.beginPath(); c(0, 3.8, 1.15); g.fill(); } else { for (let k = 0; k < 10; k++) { const r = k & 1 ? 2.1 : 4.9, a = k * Math.PI / 5; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.closePath(); g.fill(); } }
function alfinete(g, x, y, s, t, forte) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#0004'; g.beginPath(); g.ellipse(0, 0, 4.5, 1.8, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-2, -5, -8, -8, -8, -14); g.arc(0, -14, 8, Math.PI, 0); g.bezierCurveTo(8, -8, 2, -5, 0, 0); g.fillStyle = TIPOS[t][1]; g.lineWidth = forte ? 3 : 1.8; g.strokeStyle = forte ? '#fff' : '#fffc'; g.stroke(); g.fill(); g.translate(0, -14); g.scale(.95, .95); sinal(g, t); g.restore(); }
const olha = () => C.vista.fp ? C.vista.yaw : eu.ang;

/* ---- mapinha ---- */
const LADO = ['S', 'SE', 'L', 'NE', 'N', 'NO', 'O', 'SO']; let cx = '';
function desenhaMini() {
  const cv = tela, w = cv.clientWidth; if (!w) return; const r = Math.min(3, (window.devicePixelRatio || 1) * (C.T.s || 1)), n = Math.round(w * r); if (cv.width !== n) { cv.width = cv.height = n; tg = cv.getContext('2d'); } const g = tg, c = n / 2, R = c - 4.5 * r; zoom += ((eu.mont ? 62 : 34) - zoom) * .06; const k = R / zoom;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.save(); g.beginPath(); g.arc(c, c, R + r, 0, 7); g.clip(); g.fillStyle = MAR; g.fillRect(0, 0, n, n); g.imageSmoothingQuality = 'high'; g.drawImage(base, c - eu.x * k, c - eu.z * k, W * k, W * k);
  const a = olha(), cone = g.createRadialGradient(c, c, 0, c, c, R * .62); cone.addColorStop(0, '#ffffff8c'); cone.addColorStop(1, '#ffffff00'); g.fillStyle = cone; g.beginPath(); g.moveTo(c, c); g.arc(c, c, R * .62, Math.PI / 2 - a - .5, Math.PI / 2 - a + .5); g.fill();
  const gm = marcas.find(m => m.g); if (gm) { g.strokeStyle = '#fff'; g.lineWidth = 2 * r; g.setLineDash([.1, 5 * r]); g.lineCap = 'round'; g.beginPath(); g.moveTo(c, c); g.lineTo(c + (gm.x - eu.x) * k, c + (gm.z - eu.z) * k); g.stroke(); g.setLineDash([]); }
  const som2 = g.createRadialGradient(c, c, R * .72, c, c, R + r); som2.addColorStop(0, '#0b141c00'); som2.addColorStop(1, '#0b141c80'); g.fillStyle = som2; g.fillRect(0, 0, n, n); g.restore();
  // aro
  g.lineWidth = 4.5 * r; g.strokeStyle = '#1d1712'; g.beginPath(); g.arc(c, c, R + 1.6 * r, 0, 7); g.stroke(); const ou = g.createLinearGradient(0, 0, n, n); ou.addColorStop(0, '#f6dfa6'); ou.addColorStop(.5, '#b98a45'); ou.addColorStop(1, '#7c5526'); g.lineWidth = 1.7 * r; g.strokeStyle = ou; g.beginPath(); g.arc(c, c, R + 1.6 * r, 0, 7); g.stroke();
  const preso = (x, z, m) => { let dx = (x - eu.x) * k, dz = (z - eu.z) * k; const d = Math.hypot(dx, dz), f = d > m ? m / d : 1; return [c + dx * f, c + dz * f, f < 1]; };
  for (const id in J.outros) { const o = J.outros[id]; if (o.x == null) continue; const [x, y] = preso(o.x, o.z, R - 2 * r); g.fillStyle = '#ffd34a'; g.strokeStyle = '#1d1712'; g.lineWidth = 1.6 * r; g.beginPath(); g.arc(x, y, 3.8 * r, 0, 7); g.fill(); g.stroke(); }
  for (const m of marcas) if (!m.g) { const [x, y, f] = preso(m.x, m.z, R - 3 * r); if (!f) alfinete(g, x, y, .62 * r, m.t); else { g.fillStyle = TIPOS[m.t][1]; g.strokeStyle = '#fff'; g.lineWidth = 1.2 * r; g.beginPath(); g.arc(x, y, 2.8 * r, 0, 7); g.fill(); g.stroke(); } }
  if (gm) { const [x, y, f] = preso(gm.x, gm.z, R - 5 * r); if (f) { g.save(); g.translate(x, y); g.scale(r * .85, r * .85); g.fillStyle = TIPOS[gm.t][1]; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 7.5, 0, 7); g.fill(); g.stroke(); g.scale(.9, .9); sinal(g, gm.t); g.restore(); } else alfinete(g, x, y, .8 * r, gm.t, 1); }
  seta(g, c, c, .82 * r, a);
  g.fillStyle = '#1d1712'; g.beginPath(); g.arc(c, 7.5 * r, 7 * r, 0, 7); g.fill(); g.fillStyle = '#f6dfa6'; g.font = `700 ${10 * r}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', c, 8 * r);
}
function coordenadas() { const s = Math.floor(eu.x) + '|' + Math.floor(eu.z) + '|' + LADO[((Math.round(olha() / Math.PI * 4) % 8) + 8) % 8]; if (s === cx) return; cx = s; const [x, z, l] = s.split('|'), e = document.querySelector('#coord'); e.innerHTML = `<i>X</i>${x}<i>Z</i>${z}<b>${l}</b>`; }
export function iniciaMapa(d) { D = d; tela = document.querySelector('#mini canvas'); }
let qn = 0; export function mapinha() { // a cada quadro, com o jogo rodando
  carregaM(); qn++; (D.aberto() || !base || qn % 3 === 0) && terra(D.aberto() ? 9 : 2); const gm = marcas.find(m => m.g);
  if (gm) { const q = longe(gm), y = Math.max(0, alt(gm.x, gm.z)); if (q < 3.2 && !D.aberto()) { delete gm.g; grava(); som('missao'); C.feixe(null); } else { C.feixe(gm.x, gm.z, TIPOS[gm.t][1]); D.guia(gm.n, gm.x, y + 2.2, gm.z, TIPOS[gm.t][1]); } } else C.feixe(null);
  if (grande) return grande(); if (qn % 2 === 0) desenhaMini(); if (qn % 6 === 1) coordenadas();
}

/* ---- mapa grande ---- */
let grande = null, mexeC = null; export const cursorMapa = (x, y, dt) => mexeC && mexeC(x, y, dt);
export function mapaGrande(volta, sel) {
  carregaM(); const { el, bot, abre, fecha, toast } = D; let z = 2.2, vx = sel ? sel.x : eu.x, vz = sel ? sel.z : eu.z, px = vx, pz = vz, esc = sel || null;
  abre('Mapa', c => {
    const f = el('div', 'mpf'), cv = el('canvas', 'mpc'), ld = el('div', 'mpl'); f.append(cv, ld); c.appendChild(f); const g = cv.getContext('2d'); let w = 0, r = 1;
    const K = () => w / W * z, prende = () => { const m = W / z / 2; vx = clamp(vx, m, W - m); vz = clamp(vz, m, W - m); }, noMundo = p => [(p[0] - .5) * W / z + vx, (p[1] - .5) * W / z + vz], vaiZ = (q, p) => { const a = p && noMundo(p); z = clamp(q, 1, 12); if (a) { vx = a[0] - (p[0] - .5) * W / z; vz = a[1] - (p[1] - .5) * W / z; } prende(); };
    const poeC = (x, y) => { px = clamp(x, 1, W - 1); pz = clamp(y, 1, W - 1); };
    const ir = () => { if (eu.mont) return toast('Desça primeiro'); const a = achaChao(clamp(px, 4, W - 4), clamp(pz, 4, W - 4), 14); if (!a) { onde.textContent = 'Aí é água funda'; return som('nao'); } eu.x = a[0]; eu.z = a[1]; eu.py = null; eu.esc = null; fecha(); };
    let onde = null; const diz = () => { if (onde && !esc) onde.innerHTML = `<i>X</i>${Math.floor(px)}<i>Z</i>${Math.floor(pz)} <small>${Math.round(Math.hypot(px - eu.x, pz - eu.z))} m</small>`; };
    const escolhe = m => { esc = m; poeC(m.x, m.z); vx = m.x; vz = m.z; prende(); lado(); };
    function lado(v) {
      ld.textContent = ''; onde = el('div', 'coord'); ld.appendChild(onde);
      if (v === 'novo') { onde.textContent = 'O que é este lugar?'; const i = el('input'); i.placeholder = 'Nome (se quiser)'; i.maxLength = 18; ld.appendChild(i); const q = el('div', 'mpt'); for (const t in TIPOS) { const b = bot(q, '', () => { const n0 = marcas.filter(m => m.t === t).length, m = { x: +px.toFixed(1), z: +pz.toFixed(1), t, n: i.value.trim() || TIPOS[t][0] + (n0 ? ' ' + (n0 + 1) : '') }; for (const o of marcas) delete o.g; if (Math.hypot(px - eu.x, pz - eu.z) > 8) m.g = 1; marcas.push(m); if (marcas.length > 40) marcas.shift(); grava(); som('missao'); escolhe(m); }); b.append(icone(t), el('span', '', TIPOS[t][0])); } ld.appendChild(q); bot(ld, 'Voltar', () => lado(), 'larga'); return; }
      if (esc) { onde.textContent = ''; onde.append(icone(esc.t), el('strong', '', esc.n), el('small', '', `X ${Math.floor(esc.x)}  Z ${Math.floor(esc.z)} · ${Math.round(longe(esc))} m`)); bot(ld, esc.g ? 'Parar de guiar' : 'Me guiar até lá', () => { guiar(esc); if (esc.g) fecha(); else lado(); }, 'larga cheia'); if (livre()) bot(ld, 'Ir para lá agora', ir, 'larga'); bot(ld, 'Apagar marca', () => { marcas.splice(marcas.indexOf(esc), 1); esc = null; grava(); lado(); }, 'larga verm'); bot(ld, 'Voltar', () => { esc = null; lado(); }, 'larga'); return; }
      diz(); bot(ld, 'Marcar aqui', () => lado('novo'), 'larga cheia'); if (livre()) bot(ld, 'Ir para cá', ir, 'larga'); const q = el('div', 'mpz'); bot(q, '−', () => vaiZ(z / 1.6)); bot(q, '+', () => vaiZ(z * 1.6, [(px - vx) * z / W + .5, (pz - vz) * z / W + .5])); bot(q, 'Eu', () => { poeC(eu.x, eu.z); vx = eu.x; vz = eu.z; prende(); diz(); }); ld.appendChild(q);
      if (!marcas.length) ld.appendChild(el('p', 'dica', 'Toque no mapa para escolher o lugar e marque. A seta vermelha é você.')); else for (const m of [...marcas].sort((a, b) => longe(a) - longe(b))) { const b = bot(ld, '', () => escolhe(m), 'mpm' + (m.g ? ' on' : '')); b.append(icone(m.t), el('span', '', m.n), el('small', '', Math.round(longe(m)) + ' m')); }
    }
    const icone = t => { const k = el('canvas', 'mpi'); k.width = k.height = 60; const q = k.getContext('2d'); q.translate(30, 30); q.scale(2.9, 2.9); q.fillStyle = TIPOS[t][1]; q.beginPath(); q.arc(0, 0, 9.4, 0, 7); q.fill(); q.scale(1.15, 1.15); sinal(q, t); return k; };
    // dedos: um arrasta ou toca, dois dão zoom
    const ps = new Map(); let an = 0, d0 = 0; const P = e => C.noElemento(cv, e.clientX, e.clientY);
    cv.onpointerdown = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (q) { } ps.set(e.pointerId, P(e)); if (ps.size === 1) an = 0; else { an = 9; const [a, b] = [...ps.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } };
    cv.onpointermove = e => { const a = ps.get(e.pointerId); if (!a) return; const p = P(e); if (ps.size === 1) { an += Math.hypot(p[0] - a[0], p[1] - a[1]); if (an > .025) { vx -= (p[0] - a[0]) * W / z; vz -= (p[1] - a[1]) * W / z; prende(); } ps.set(e.pointerId, p); } else { ps.set(e.pointerId, p); const [q, b] = [...ps.values()], d = Math.hypot(q[0] - b[0], q[1] - b[1]); if (d0 > .01) vaiZ(z * d / d0, [(q[0] + b[0]) / 2, (q[1] + b[1]) / 2]); d0 = d; } };
    cv.onpointerup = cv.onpointercancel = e => { const p = ps.get(e.pointerId); ps.delete(e.pointerId); if (!p || an > .025 || e.type === 'pointercancel') return; const [x, y] = noMundo(p), m = marcas.map(m => [Math.hypot((m.x - x) * K(), (m.z - y) * K() - 12), m]).sort((a, b) => a[0] - b[0])[0]; som('clique'); if (m && m[0] < 17) return escolhe(m[1]); poeC(x, y); if (esc || ld.querySelector('input')) { esc = null; lado(); } else diz(); };
    cv.onwheel = e => { e.preventDefault(); vaiZ(z * (e.deltaY < 0 ? 1.2 : 1 / 1.2), P(e)); };
    mexeC = (x, y, dt) => { const v = dt * 260 / z; poeC(px + x * v, pz + y * v); const m = W / z * .36; vx = clamp(vx, px - m, px + m); vz = clamp(vz, pz - m, pz + m); prende(); diz(); };
    prende(); lado();
    grande = () => {
      if (!cv.isConnected) { grande = mexeC = null; return; } if (qn % 2) return; const cw = cv.clientWidth; if (!cw) return; r = Math.min(2.5, (window.devicePixelRatio || 1) * (C.T.s || 1)); w = cw; const n = Math.round(cw * r); if (cv.width !== n) cv.width = cv.height = n;
      const k = K() * r, X = x => (x - vx) * k + n / 2, Y = y => (y - vz) * k + n / 2; g.fillStyle = MAR; g.fillRect(0, 0, n, n); g.imageSmoothingQuality = 'high'; g.drawImage(base, X(0), Y(0), W * k, W * k);
      // quadriculado discreto, de 50 em 50
      g.strokeStyle = '#ffffff24'; g.fillStyle = '#ffffffb0'; g.lineWidth = r; g.font = `600 ${9 * r}px system-ui,sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top'; const ps = z < 1.6 ? 100 : z < 5 ? 50 : 10; g.beginPath(); for (let q = ps; q < W; q += ps) { if (X(q) > 0 && X(q) < n) { g.moveTo(X(q), 0); g.lineTo(X(q), n); g.fillText(q, X(q) + 2 * r, 2 * r); } if (Y(q) > 12 * r && Y(q) < n) { g.moveTo(0, Y(q)); g.lineTo(n, Y(q)); g.fillText(q, 2 * r, Y(q) + 2 * r); } } g.stroke();
      const nome = (x, y, s, cor, t = 13) => { g.font = `700 ${t * r}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 3.4 * r; g.strokeStyle = '#17130fd0'; g.strokeText(s, x, y); g.fillStyle = cor; g.fillText(s, x, y); };
      nome(X(420), Y(102), 'Cidade', '#dff1ff'); for (const p of (M.S.vila && M.S.vila.pt) || []) if (p[3] !== 'Centro' && !/Março/.test(p[3])) nome(X(p[0]), Y(p[1]) - 10, p[3], '#ffe9bd', 12); nome(X((VILA.x0 + VILA.x1) / 2), Y(VILA.z0 + 2), VILA.n, '#ffe9bd', 12);
      const gm = marcas.find(m => m.g); if (gm) { g.strokeStyle = '#fff'; g.lineWidth = 2.4 * r; g.lineCap = 'round'; g.setLineDash([.1, 6 * r]); g.beginPath(); g.moveTo(X(eu.x), Y(eu.z)); g.lineTo(X(gm.x), Y(gm.z)); g.stroke(); g.setLineDash([]); }
      for (const id in J.outros) { const o = J.outros[id]; if (o.x == null) continue; g.fillStyle = '#ffd34a'; g.strokeStyle = '#17130f'; g.lineWidth = 2 * r; g.beginPath(); g.arc(X(o.x), Y(o.z), 5.5 * r, 0, 7); g.fill(); g.stroke(); nome(X(o.x), Y(o.z) - 9 * r, o.n, '#ffe08a', 12); }
      seta(g, X(eu.x), Y(eu.z), 1.15 * r, olha()); for (const m of [...marcas].sort((a, b) => a.z - b.z)) { alfinete(g, X(m.x), Y(m.z), (m === esc ? 1.3 : 1) * r, m.t, m.g || m === esc); if (z > 2 || m === esc) nome(X(m.x), Y(m.z) + 12 * r, m.n, '#fff', 11); }
      if (!esc) { const a = X(px), b = Y(pz), s = 9 * r; for (const [cor, l] of [['#17130f', 4], ['#fff', 2]]) { g.strokeStyle = cor; g.lineWidth = l * r; g.beginPath(); g.arc(a, b, s * .62, 0, 7); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(a + u * s * .62, b + v * s * .62); g.lineTo(a + u * s * 1.25, b + v * s * 1.25); } g.stroke(); } }
      if (falta) nome(n / 2, n - 8 * r, 'Desenhando o mapa...', '#fff', 11);
    };
  }, { volta, cls: 'pmapa' });
}
