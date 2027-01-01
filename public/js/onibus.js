/* As outras vilas (praia, igarapé e Boa Vista), as paradas e os ônibus que passam de vila em vila.
   S.vila.pt = [[x, z, giro, nome]] são as paradas, na ordem da viagem; S.vila.ob2 = 1 quando já foi feito nesta ilha.
   Passageiro: S.car[ônibus].lo[pessoa] = banco. Só o dono da sala decide; vale para morador e para jogador. */
import { W, CHAO, PECAS } from './config.js';
import { M, alt, natEm, occ, dim, viaC, rel, refaz, coluna, LOJ } from './mundo.js';
import { nivela, pinta } from './estrada.js';
import { gira, podePronta, tamPronta, limpaTerreno, poeEnf } from './prontas.js';
import { VEI } from './modcarros.js';
import { K, V, sobe, desceDo } from './carros.js';
import { sujo } from './cena.js';
import { EX, FAZ, MOR, de, diz, noite, vai, passo, DX, DZ, frenteDe, olhaPara, A0, grava, naRua, dirigeNp, entra, sai, partida } from './moradores.js';
// nome, placa, construções [planta, x, z, giro], gente [tipo, nome, casa, vaga, carro], onde procurar lugar para a parada e a placa [x, z, giro]
export const VILAS = [
  { n: 'Vila Boa Vista', x: 247, z: 44, placa: 'placaV3', obras: [['casaR', 232, 31, 0], ['casaT', 244, 33, 0], ['casaL', 253, 27, 0], ['pracinha', 234, 49, 2], ['casaV', 249, 49, 2]], gente: [['criadora', 'Nazaré', 1, 0], ['morador', 'Otávio', 2, 0, 'picape'], ['velhinho', 'Seu Cícero', 0, 0], ['moradora', 'Ivone', 4, 0]], ponto: [242, 47.5, 2], sinal: [233, 47.5, 2] },
  { n: 'Vila Igarapé', x: 90.5, z: 222, placa: 'placaV2', obras: [['casaR', 77, 208, 3], ['casaT', 79, 220, 3], ['casaJ', 95, 209, 1], ['roca', 96, 223, 1]], gente: [['moradora', 'Lúcia', 2, 0], ['morador', 'Edson', 0, 0, 'motoT'], ['pedreiro', 'Jonas', 1, 0]], ponto: [86.5, 228, 3], sinal: [95, 234, 2] },
  { n: 'Vila da Praia', x: 44, z: 420, placa: 'placaV1', via: [2, 5, 44, 430, 44, 452, 0], obras: [['casaR', 31, 407, 3], ['casaT', 33, 420, 3], ['casaL', 27, 430, 3], ['casaV', 49, 404, 1], ['pracinha', 49, 426, 1], ['casaT', 49, 441, 1]], gente: [['pescador', 'Tião', 1, 0], ['pescador', 'Beto', 0, 0, 'motoR'], ['moradora', 'Marlene', 3, 0], ['velhinha', 'Dona Cida', 2, 0]], ponto: [48.5, 419, 1], sinal: [49, 399, 2] }
];
const livreAqui = (i, n) => { const S = M.S, x = i % W, z = i / W | 0; return !S.piso[i] && !S.obj[i] && !occ[i] && !S.pl[i] && !coluna(i).length && viaC[i] < 1 && !S.par[i * 2] && !S.par[i * 2 + 1] && !LOJ.veta(i) && alt(x + .5, z + .5) > .25; };
// procura o canto livre mais perto para uma peça e põe lá, com o chão nivelado
function poePerto(k, px, pz, r, max = 14) {
  const S = M.S, [w, h] = dim({ k, r }), L = []; for (let z = -max; z <= max; z++) for (let x = -max; x <= max; x++) L.push([Math.hypot(x, z), Math.floor(px) + x, Math.floor(pz) + z]); L.sort((a, b) => a[0] - b[0]);
  for (const [, x, z] of L) { let ok = 1; for (let b = -1; b <= h && ok; b++) for (let a = -1; a <= w && ok; a++) { const i = (z + b) * W + x + a, d = a >= 0 && b >= 0 && a < w && b < h; if (d ? !livreAqui(i) : S.obj[i] || occ[i] || coluna(i).length) ok = 0; } if (!ok) continue; // a frente precisa dar para a rua
    const f = [x + w / 2 + DX[r] * (w / 2 + 2.4), z + h / 2 + DZ[r] * (h / 2 + 2.4)]; if (k === 'pontoO' && viaC[(f[1] | 0) * W + (f[0] | 0)] < 2) continue; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const i = (z + b) * W + x + a; if (natEm(i)) K.mu('mods', i, { r: 1e9 }); } K.mu('obj', z * W + x, { k, r }); refaz(); return [x + w / 2, z + h / 2]; } return null;
}
export function fazVilas() { // uma vez por ilha, por quem abriu o mundo
  const S = M.S, v = S.vila; if (!v || !v.n || v.ob2) return; v.ob2 = 1; v.pt = []; let nova = 0;
  const ponto = (x, z, r, n) => { const p = poePerto('pontoO', x, z, r); if (p) v.pt.push([+p[0].toFixed(1), +p[1].toFixed(1), r, n]); };
  ponto(368, 314.6, 2, 'Vila 1° de Março'); ponto(388, 205.5, 2, 'Centro');
  for (const q of VILAS) {
    if (naRua(q.x, q.z, 12) < 0) continue; if (q.via && Object.keys(S.vias).every(k => k[0] === 'm' || Math.hypot(S.vias[k][2] - q.x, S.vias[k][3] - q.z) > 60)) { const t = q.via, e = []; for (let z = Math.min(t[3], t[5]) - 3; z <= Math.max(t[3], t[5]) + 3; z++) for (let x = t[2] - 4; x <= t[2] + 4; x++) { const i = z * W + x; if (S.piso[i] || S.obj[i] || S.blo[i] || S.pl[i]) e.push(i); } if (!e.length) { const h = nivela(t, () => true); for (const j in h) K.mu('tr', j, h[j]); for (let z = t[3] - 3; z <= t[5] + 3; z++) for (let x = t[2] - 4; x <= t[2] + 4; x++) { const i = z * W + x; if (natEm(i)) K.mu('mods', i, { r: 1e9 }); } K.mu('vias', 'w' + S.nid++, t.slice()); pinta(); sujo.via = 1; } }
    const cs = []; for (const [k, x, z, r] of q.obras) { if (podePronta(k, x, z, r)) { cs.push(null); continue; } const [w, h] = tamPronta(k, r); limpaTerreno(x, z, w, h); const p = gira(k, x, z, r), c = [x, z, w, h, r]; for (const T of ['piso', 'par', 'blo', 'obj', 'pl']) for (const [i, o] of p[T]) if (S[T][i] == null) K.mu(T, i, o); poeEnf(p, 1); cs.push(/^(casa|sobrado)/.test(k) ? c : null); nova = 1; refaz();
      if (k !== 'roca' && k !== 'pracinha') for (let d = 0; d < 4; d++) { const f = frenteDe(c, d + .5), i = (f[1] | 0) * W + (f[0] | 0); if (livreAqui(i) && viaC[i] < 1) { if (natEm(i)) K.mu('mods', i, { r: 1e9 }); K.mu('piso', i, { k: 'pisoP' }); } } }
    refaz(); poePerto(q.placa, q.sinal[0], q.sinal[1], q.sinal[2]); ponto(...q.ponto, q.n);
    const feitos = []; for (const [k, n, ca, cm, ve] of q.gente) { const c = cs[ca]; if (!c) continue; const f = frenteDe(c, 1), id = 'np' + S.nid++, o = { k, n, s: 3100 + S.nid * 37 % 9000, x: f[0], z: f[1], hx: f[0], hz: f[1], vi: 1, ca: c, cm }; if (ve) { const g = vagaRua(q); if (g) { o.car = 'c' + S.nid++; K.mu('car', o.car, { k: ve, x: g[0], z: g[1], r: g[2], c: S.nid % 6, by: 0, ps: 0, f: 0 }); } } K.mu('mor', id, o); feitos.push(id); }
  }
  // dois ônibus, cada um começa em uma parada
  if (v.pt.length > 1) [[0, 'Jorge', 1], [Math.floor(v.pt.length / 2), 'Sandro', 3]].forEach(([p, n, c]) => { const t = v.pt[p], g = naRuaXZ(t); if (!g) return; const b = 'c' + S.nid++, id = 'np' + S.nid++; K.mu('car', b, { k: 'onibus', x: g[0], z: g[1], r: g[2], c, by: 0, ps: 0, f: 0 }); K.mu('mor', id, { k: 'motorista', n, s: 700 + c * 91, x: g[0], z: g[1], hx: g[0], hz: g[1], vi: 1, car: b, pt: (p + 1) % v.pt.length }); });
  K.nid(); refaz(); sujo.nat = sujo.pecas = 1; return nova;
}
// ponto do asfalto na frente da parada e o rumo da rua ali
function naRuaXZ([x, z, r]) { for (let d = 2; d < 7; d += .5) { const X = x + DX[r] * d, Z = z + DZ[r] * d; if (viaC[(Z | 0) * W + (X | 0)] > 1) return [X + DX[r] * 1.5, Z + DZ[r] * 1.5, r & 1 ? 0 : Math.PI / 2]; } return null; }
function vagaRua(q) { const S = M.S; for (const s of [-14, 12, -9, 17, 8, -19]) { const v = q.x > 200 ? [q.x + s, q.z + 1.2, Math.PI / 2] : [q.x + 1.2, q.z + s, 0]; if (viaC[(v[1] | 0) * W + (v[0] | 0)] > 1 && Object.values(S.car).every(c => Math.hypot(c.x - v[0], c.z - v[1]) > 5)) return v; } return null; }

/* ---- motorista ---- */
const PARA = 11; // segundos em cada parada
const pts = () => (M.S.vila && M.S.vila.pt) || [], noPonto = i => Object.values(MOR).find(n => n.at && n.at.t === 'onibus' && n.at.f === 3 && n.at.k === i && n.dir);
FAZ.onibus = (n, a, dt, js) => {
  const S = M.S, A = A0(n), P = pts(), c = S.car[A.car]; if (!c || P.length < 2) { n.esp = 60; return true; } a.tp = (a.tp || 0) + dt;
  if (!a.f) { if (c.by && c.by !== n.id) { n.mv = 0; if (a.tp > 5) return true; return false; } if (!n.dir) { const r = vai(n, c.x - Math.cos(c.r) * 1.9, c.z + Math.sin(c.r) * 1.9, dt, 2.4); if (!r && a.tp < 25) return false; if (!entra(n, A.car)) return true; } a.f = 1; }
  if (!n.dir) return true;
  if (a.f === 1) { a.k = (A.pt || 0) % P.length; const t = P[a.k], g = naRuaXZ(t) || t; n.dir.vm = 9.5; if (!partida(n, g[0], g[1]) && Math.hypot(n.dir.x - g[0], n.dir.z - g[1]) > 9) { a.ru = (a.ru || 0) + 1; grava(n, { pt: (a.k + 1) % P.length }); if (a.ru > P.length) { a.ru = 0; sai(n); n.esp = 40; return true; } return false; } a.ru = 0; a.f = 2; a.tp = 0; return false; }
  if (a.f === 2) { const r = n.dir.p.length ? dirigeNp(n, dt, js) : 1; if (r < 0) return true; if (!r && a.tp < 240) return false; a.f = 3; a.tp = 0; n.dir.v = 0; a.av = 0; K.todos({ t: 'som', k: 'portaA', x: n.dir.x, z: n.dir.z }); diz(n, P[a.k][3] + '!', 3); }
  if (a.f === 3) { const d = n.dir; if ((a.av -= dt) < 0) { a.av = .5; K.manda({ t: 'ca', i: d.id, x: +d.x.toFixed(2), z: +d.z.toFixed(2), r: +d.r.toFixed(3), v: 0, w: 0, y: 0, s: Math.round(performance.now()), q: 620, b: 1 }); const v = V[d.id]; if (v) { v.tv = v.ty = 0; v.tx = d.x; v.tz = d.z; v.tr = d.r; } } if (a.tp < PARA) return false; K.todos({ t: 'som', k: 'portaF', x: d.x, z: d.z }); { const q = S.car[d.id], f = noite() ? 1 : 0; if (((q.f || 0) & 1) !== f) K.mu('car', d.id, { ...q, f: (q.f & ~1) | f }); } grava(n, { pt: (a.k + 1) % P.length }); a.f = 1; }
  return false; };
const porta = d => { const q = VEI.onibus, s = Math.sin(d.r), c = Math.cos(d.r), x = -(q.l / 2 + .6), z = q.desce; return [d.x + c * x + s * z, d.z - s * x + c * z]; };

/* ---- passageiro ---- */
const pontoPerto = (x, z, max) => { let m = -1, md = max; pts().forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < md) { md = d; m = i; } }); return m; };
EX.viaja = (n, A) => pts().length > 1 && !/^(velhinh|crianca|motorista|socorrista)/.test(A.k) && !A.ob && Object.values(MOR).some(o => o.at && o.at.t === 'onibus') && Object.values(MOR).filter(o => o.at && o.at.t === 'viaja').length < 7 && pontoPerto(n.x, n.z, 75) >= 0;
FAZ.viaja = (n, a, dt, js) => {
  const S = M.S, A = A0(n), P = pts(); a.tp = (a.tp || 0) + dt; const fase = f => { a.f = f; a.tp = 0; n.cam = null; };
  const larga = () => { if (Math.hypot(n.x - A.hx, n.z - A.hz) > 110 && !js.some(p => Math.hypot(p.x - n.x, p.z - n.z) < 50 || Math.hypot(p.x - A.hx, p.z - A.hz) < 50)) { n.x = A.hx; n.z = A.hz; } return true; };
  if (!a.f) { if (a.o == null) { a.o = pontoPerto(n.x, n.z, 130); if (a.o < 0) return larga(); if (a.casa == null) a.casa = a.o; } const p = P[a.o], j = (a.j ??= Math.random() * 2 - 1), r = vai(n, p[0] + DX[p[2]] * 1.1 + DZ[p[2]] * j, p[1] + DZ[p[2]] * 1.1 + DX[p[2]] * j, dt); if (r < 0 || a.tp > 160) return larga(); if (!r) return false; fase(1); diz(n, de(['Tomara que não demore', 'Lá vem ele?', 'Vou visitar a comadre'])); }
  if (a.f === 1) { n.mv = 0; const p = P[a.o]; n.ang += Math.atan2(Math.sin(Math.atan2(DX[p[2]], DZ[p[2]]) - n.ang), Math.cos(Math.atan2(DX[p[2]], DZ[p[2]]) - n.ang)) * Math.min(1, dt * 5); const b = noPonto(a.o); if (b && b.at.tp < PARA - 4) { a.b = b.id; fase(2); } return a.tp > 420 ? larga() : false; }
  const b = MOR[a.b];
  if (a.f === 2) { if (!b || !b.dir || b.at.f !== 3) { fase(0); return false; } const q = porta(b.dir); n.fan = 1; if (!passo(n, q[0], q[1], 2.6, dt) && a.tp < 5) return false; if (!sobe(b.dir.id, n.id)) { diz(n, 'Ih, tá cheio'); fase(0); return false; } n.bus = 1; n.mv = 0; const o = P.map((_, i) => i).filter(i => i !== a.o); a.d = a.volta ? a.casa : de(o); fase(3); return false; }
  if (a.f === 3) { n.mv = 0; const d = b && b.dir; if (!d || !S.car[d.id] || !(S.car[d.id].lo || {})[n.id]) { n.bus = 0; desceDo(n.id); return larga(); } n.x = d.x; n.z = d.z; if (b.at.f !== 3 || b.at.k !== a.d) return false; const q = porta(d); desceDo(n.id); n.bus = 0; n.x = q[0]; n.z = q[1]; diz(n, de(['Obrigado, motorista!', 'Cheguei!', 'Valeu!'])); if (a.volta) return true; a.o = a.d; a.e = 40 + Math.random() * 50; fase(4); return false; }
  // passeia um pouco pela vila e volta
  if ((a.e -= dt) < 0) { a.volta = 1; a.q = null; fase(0); return false; } if (!a.q) { const p = P[a.o]; a.q = [p[0] + (Math.random() - .5) * 26, p[1] + (Math.random() - .5) * 26]; a.pa = 2 + Math.random() * 5; } const r = a.ok ? 1 : vai(n, a.q[0], a.q[1], dt, 1.25); if (r) { a.ok = 1; n.mv = 0; if ((a.pa -= dt) < 0) { a.q = null; a.ok = 0; } } return false; };
