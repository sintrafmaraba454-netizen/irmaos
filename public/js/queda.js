/* Árvores que racham, tombam e esmagam o que estiver embaixo. Todos veem a queda; só o dono da sala decide o que quebrou. */
import { W, CHAO, NAT, PECAS, BICHOS } from './config.js';
import { M, clamp, alt, natEm, objEm, comodo, casas, coluna, yN, arvoreEm } from './mundo.js';
import { solta, vista } from './cena.js';
import { em } from './som.js'; import { larga } from './gestos.js';
export const Q = { avisou: {} }; // ferramentas do jogo.js
export const rachas = {}, caindo = []; // rachas[i] = { r quanto rachou, g lado de quem corta, t }
const FOLHA = ['#5d7a34', '#7a9a4a', '#6f8f3e', '#8aa65a'];

export function racha(m) {
  const x = m.i % W + .5, z = (m.i / W | 0) + .5, y = alt(x, z), A = arvoreEm(m.i); if (!A) return; const v = rachas[m.i]; rachas[m.i] = { r: m.r, g: v ? v.g : m.g, t: M.S.t, k: A.k, e: A.e }; const s = Math.sin(m.g) * .3, c = Math.cos(m.g) * .3;
  if (!m.s) { em('tora', x, z, 28); solta(x + s, y + .7, z + c, ['#e0bd84', '#c89a5e', '#6e513a'], 8, .9, .5); } if (Math.hypot(x - Q.eu.x, z - Q.eu.z) < 20 && Math.random() < (m.s ? .3 : 1)) solta(x + (Math.random() - .5) * 2, y + NAT[A.k].copa * A.e * .8, z + (Math.random() - .5) * 2, FOLHA, 3, .25); if (m.r > .45 && (!v || v.r <= .45 || Math.random() < (m.s ? .12 : .7))) em('racha', x, z, 28, .5 + m.r * .5);
}
const compr = c => NAT[c.k].copa * c.e + NAT[c.k].raio * c.e * .35, FUST = { arvore: .62, arvore2: .6, coqueiro: .85, acaizeiro: .75, bananeira: .6, samauma: .7, castanheira: .74 };
// casas por onde a árvore passa: a = distância do pé, p = afastamento do tronco
function faixa(i, k, e, d) { const x0 = i % W + .5, z0 = (i / W | 0) + .5, s = Math.sin(d), c = Math.cos(d), H = compr({ k, e }), R = NAT[k].raio * e * .72, T = NAT[k].copa * e * FUST[k], n = Math.ceil(H + 2), l = []; for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const A = a * s + b * c, P = Math.abs(a * c - b * s), x = x0 + a, z = z0 + b; if (A < .45 || A > H || P > (A < T ? .72 : R) || x < 1 || z < 1 || x > W - 1 || z > W - 1) continue; l.push({ i: (z | 0) * W + (x | 0), a: A, p: P, copa: A >= T }); } return l.sort((q, w) => q.a - w.a); }
const temObra = i => { const S = M.S; return !!(coluna(i).length || S.par[i * 2] || S.par[i * 2 + 1] || S.obj[i] || objEm(i) || comodo[i] > 0); };
export const vaiCairNaCasa = (i, A, d) => faixa(i, A.k, A.e, d).some(q => temObra(q.i));

export function tomba(m) {
  const x = m.i % W + .5, z = (m.i / W | 0) + .5; delete rachas[m.i]; const H = compr(m), h2 = H * .75, xp = x + Math.sin(m.d) * h2, zp = z + Math.cos(m.d) * h2, y = alt(x, z);
  const c = { ...m, x, z, y, H, th: m.n ? .12 : .035, om: m.n ? .5 : .12, fim: 0, t: 0, q: 0, fimTh: clamp(1.5 - Math.atan2(Math.max(-1, alt(xp, zp)) - y, h2), 1.05, 1.95), cel: Q.J.dono ? faixa(m.i, m.k, m.e, m.d) : null, mortos: {} }; caindo.push(c); em('tomba', x, z, 45);
}
export function quedas(dt) {
  for (const i in rachas) if (M.S.t - rachas[i].t > 70 || M.S.t < rachas[i].t - 5 || !arvoreEm(+i)) delete rachas[i];
  for (let n = caindo.length - 1; n >= 0; n--) { const c = caindo[n]; c.t += dt; if (c.fim) { if ((c.tf += dt) > 17) caindo.splice(n, 1); continue; }
    const k = 9.8 * 1.15 / (c.H * .62), p = Math.ceil(dt / .01), h = dt / p; for (let q = 0; q < p; q++) { c.om += k * Math.sin(c.th) * h; c.th += c.om * h; if (c.th >= c.fimTh) { c.th = c.fimTh; if (!c.bateu) bateu(c); if (c.om > .35 && c.q < 3) { c.om *= -.17; c.q++; } else { c.fim = 1; c.tf = 0; break; } } }
    if (!c.rama && c.th > .75) { c.rama = 1; em('ramo', c.x, c.z, 40); } if (c.cel && !c.bateu) esmaga(c, false); }
}
const ponto = (c, a) => [c.x + Math.sin(c.d) * a, c.z + Math.cos(c.d) * a];
function bateu(c) {
  c.bateu = 1; const [x, z] = ponto(c, c.H * .65), d = Math.hypot(x - Q.eu.x, z - Q.eu.z); em('cai', x, z, 60); if (d < 14) vista.treme = Math.max(vista.treme || 0, .45 * (1 - d / 16)); if (d < 26) for (let q = 1; q <= 5; q++) { const [px, pz] = ponto(c, c.H * q / 5); solta(px, alt(px, pz) + .25, pz, q > 2 ? FOLHA : ['#b39a78', '#8a7358'], q > 2 ? 12 : 5, 1.3); }
  if (!c.cel) return; esmaga(c, true); if (c.quebrou) Q.avisa(c.p, { t: 'toast', s: 'A árvore caiu em cima da construção!', som: 'nao' });
  const q = NAT[c.k], g = { ...q.d }; if (c.f) g[q.fr] = (g[q.fr] || 0) + q.q; const n = g.madeira || 0; delete g.madeira; if (n) { const p = Math.min(7, Math.ceil(n / 2)), T = c.H * FUST[c.k]; for (let k = 0; k < p; k++) { const [x, z] = ponto(c, .9 + (k + .5) / p * Math.max(1.6, T - .6)), l = (k % 2 ? 1 : -1) * (.45 + Math.random() * .3); larga('madeira', Math.floor(n / p) + (k < n % p ? 1 : 0), x + Math.cos(c.d) * l, z - Math.sin(c.d) * l); } } if (Object.keys(g).length) Q.ganha(c.p, g);
}
// altura do tronco em cima de um ponto, enquanto a árvore desce
function esmaga(c, tudo) {
  const S = M.S, tg = Math.tan(Math.min(c.th, 1.54)), al = c.H * Math.sin(c.th), alturaEm = (a, copa) => c.y + .3 + a / tg - (copa ? NAT[c.k].raio * c.e * .55 : .2);
  for (const q of c.cel) { if (q.ok || (!tudo && (q.a > al || alturaEm(q.a, q.copa) > topoDe(q.i)))) continue; q.ok = 1; if (quebra(c, q)) { c.om *= .84; c.quebrou = 1; } }
  if (c.th < .5) return; const pega = (x, z, h) => { const dx = x - c.x, dz = z - c.z, s = Math.sin(c.d), k = Math.cos(c.d), a = dx * s + dz * k, p = Math.abs(dx * k - dz * s), copa = a > c.H * FUST[c.k]; return a > .5 && a < al && p < (copa ? 1.35 : .62) && (tudo || alturaEm(a, copa) < h) ? (copa ? 1 : 2) : 0; };
  const B = Q.bichos(); for (const id in B) { const b = B[id]; if (c.mortos[id] || b.den || (S.bic[id] && S.bic[id].by) || (b.voa ? b.est === 1 || (b.y || 0) > 2.5 : 0)) continue; if (pega(b.x, b.z, alt(b.x, b.z) + 1.1)) { c.mortos[id] = 1; Q.fere(b, 999, c.p); } }
  for (const p of Q.gente()) { if (c.mortos[p.id] || p.esc) continue; const f = pega(p.x, p.z, (p.py ?? 1) + 1.6); if (f) { c.mortos[p.id] = 1; Q.avisa(p.id, { t: 'dano', d: Math.round((f === 2 ? 70 : 28) * (NAT[c.k].tr > .2 ? 1 : c.k === 'coqueiro' ? .8 : .35)), x: c.x, z: c.z, k: 'arvore' }); } }
}
function topoDe(i) { const S = M.S, h = alt(i % W + .5, (i / W | 0) + .5); let m = h; for (const b of coluna(i)) m = Math.max(m, yN(b[0]) + PECAS[b[1]].u * .5); for (const e of [i * 2, i * 2 + 1]) if (S.par[e]) m = Math.max(m, PECAS[S.par[e].k].par ? CHAO + 2.5 : h + 1); if (comodo[i] > 0) m = Math.max(m, CHAO + 2.8); if (objEm(i)) m = Math.max(m, h + 1.2); const n = natEm(i); if (n) m = Math.max(m, h + (NAT[n.k].tomba ? NAT[n.k].copa * .6 : .5)); return m; }
function quebra(c, q) { // devolve true se quebrou algo construído
  const S = M.S, i = q.i, forte = !q.copa; let f = 0; const fx = k => Q.todos({ t: 'fx', f: k, i });
  const col = coluna(i); if (col.length) { const alto = Math.max(...col.map(b => b[0] + PECAS[b[1]].u)), fica = col.filter(b => !(forte || PECAS[b[1]].telha || b[1] === 'bVidro' || b[0] + PECAS[b[1]].u > alto - 3 && q.p < 1.3)); if (fica.length < col.length) { f = 1; if (col.some(b => b[1] === 'bVidro' && !fica.includes(b))) fx('vidro'); Q.mu('blo', i, fica); } }
  if (forte || q.p < 1.2) { for (const e of [i * 2, i * 2 + 1, (i + W) * 2, (i + 1) * 2 + 1]) if (S.par[e] && (e >> 1 === i || forte)) { if (/^janela/.test(S.par[e].k)) fx('vidro'); Q.mu('par', e, 0); f = 1; }
    if (comodo[i] > 0 && !c.furou) { const cs = casas.find(h => h.id === comodo[i]); let m = null, md = 9; if (cs && !cs.bl) for (const j of cs.cel) for (const e of [j * 2, j * 2 + 1, (j + W) * 2, (j + 1) * 2 + 1]) if (S.par[e]) { const d = Math.hypot((e >> 1) % W - i % W, ((e >> 1) / W | 0) - (i / W | 0)); if (d < md) { md = d; m = e; } } if (m !== null) { c.furou = 1; Q.mu('par', m, 0); f = 1; } }
    const O = objEm(i); if (O && O[1] && !PECAS[O[1].k].plano) { const [k, o] = O, g = {}; for (const n in o.it || {}) g[n] = o.it[n]; if (o.ov) g.ovo = (g.ovo || 0) + o.ov; if (Object.keys(g).length) Q.ganha(c.p, g); const B = Q.bichos(); for (const b in B) if (B[b].den === k) { B[b].den = 0; B[b].x = i % W + .5; B[b].z = (i / W | 0) + .5; } Q.mu('obj', k, 0); f = 1; }
    if (S.piso[i] && forte && S.piso[i].k === 'pisoM' && Math.random() < .3) { Q.mu('piso', i, 0); f = 1; } }
  if (S.pl[i]) { const A = arvoreEm(i); if (A) { if (forte && c.n < 2 && Math.random() < .5) Q.derruba(i, A, c.d + (Math.random() - .5) * .5, c.p, c.n + 1); } else Q.mu('pl', i, 0); }
  const n = natEm(i); if (n && i !== c.i) { const r = NAT[n.k]; if (r.peq || r.pega) Q.mu('mods', i, { r: Q.livre() ? 1e9 : S.t + 500 }); else if (r.tomba) { c.om *= .75; if (c.n < 2 && Math.random() < .22) Q.derruba(i, arvoreEm(i), c.d + (Math.random() - .5) * .5, c.p, c.n + 1); } else if (forte) c.om *= .6; }
  if (f) fx('quebra'); return !!f;
}
