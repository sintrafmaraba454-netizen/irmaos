/* Fogo do isqueiro: queima peça, móvel, planta, árvore, mato e veículo. O dono da sala decide o que pega e o que some; todos desenham.
   F[chave] = { t tipo, i casa ou borda, n nível, j veículo, x, y, z, w largura, h altura, d duração, q quanto já queimou }. Só o mato passa fogo adiante. */
import { W, CHAO, NAT, PECAS } from './config.js';
import { M, clamp, alt, natEm, arvoreEm, temMato, objEm, coluna, dim, yN, comodo } from './mundo.js';
import { K, V, noCarro } from './carros.js';
import { VEI } from './modcarros.js';
import { solta } from './cena.js';
export const F = {}; const DUR = { mato: 4, planta: 6, nat: 6, piso: 8, obj: 9, borda: 10, bloco: 10, jan: 9, arv: 14, carro: 14 };
const meio = i => [i % W + .5, (i / W | 0) + .5];
// existe mesmo? devolve onde e de que tamanho é a chama
function mede(t, i, n, j) {
  const S = M.S, [x, z] = meio(i), y = alt(x, z); if (t === 'mato') return temMato(i) ? { x, y, z, w: .9, h: .55 } : null; if (t === 'nat') { const o = natEm(i); return o && !arvoreEm(i) && !NAT[o.k].min ? { x, y, z, w: .7, h: .8 } : null; } if (t === 'arv') { const A = arvoreEm(i); return A ? { x, y, z, w: 1.1, h: Math.min(5, NAT[A.k].copa * A.e * .8) } : null; } if (t === 'planta') return S.pl[i] && !arvoreEm(i) ? { x, y, z, w: .7, h: .8 } : null;
  if (t === 'piso') return S.piso[i] ? { x, y: CHAO + .12, z, w: .9, h: .5 } : null; if (t === 'obj') { const o = S.obj[i]; if (!o) return null; const [w, h] = dim(o); return { x: i % W + w / 2, y: S.piso[i] ? CHAO + .12 : y, z: (i / W | 0) + h / 2, w: Math.max(w, h) * .8, h: PECAS[o.k].plano ? .4 : 1.1 }; }
  if (t === 'borda') { const c = i >> 1, o = i & 1, w = S.par[i]; if (!w) return null; const X = c % W + (o ? 0 : .5), Z = (c / W | 0) + (o ? .5 : 0); return { x: X, y: Math.max(S.piso[c] ? CHAO + .12 : 0, alt(X, Z)), z: Z, w: .9, h: PECAS[w.k].par ? 2 : 1 }; } if (t === 'bloco') return coluna(i).some(b => b[0] === n) ? { x, y: yN(n), z, w: 1, h: .9 } : null; if (t === 'jan') { const q = S.jan[j]; return q && !q.by ? { x: q.x, y: .1, z: q.z, w: 1.4, h: .8 } : null; }
  if (t === 'carro') { const c = S.car[j]; if (!c || c.by || c.ps) return null; const v = V[j] || c; return { x: v.x, y: alt(v.x, v.z), z: v.z, w: VEI[c.k].l * 1.2, h: 2 }; } return null;
}
const chave = (t, i, n, j) => t + '_' + (j ?? i) + '_' + (n ?? '');
export function ageFogo(pid, a, p) {
  const S = M.S; if (a.a === 'apaga') { if (!(K.inv(pid).baldeA > 0)) return; const l = Object.keys(F).filter(k => Math.hypot(F[k].x - p.x, F[k].z - p.z) < 4.5); if (!l.length) return; K.mInv(pid, 'baldeA', -1); K.mInv(pid, 'balde', 1); K.todos({ t: 'fogo', fim: l }); K.avisa(pid, { t: 'toast', s: 'Fogo apagado', som: 'agua' }); return; }
  if (!(K.inv(pid).isqueiro > 0)) return; acende(String(a.t), a.i | 0, a.n, a.j, 0, p);
}
function acende(t, i, n, j, g, p) { if (Object.keys(F).length > 60) return; const k = chave(t, i, n, j), m = !F[k] && mede(t, i, n, j); if (!m || (p && Math.hypot(m.x - p.x, m.z - p.z) > 6)) return; for (const c of ['x', 'y', 'z', 'w', 'h']) m[c] = +m[c].toFixed(2); K.todos({ t: 'fogo', k, f: { t, i, n, j, g, d: DUR[t] + Math.random() * 2, ...m } }); }
export function chegaFogo(m) { if (Array.isArray(m.fim)) { for (const k of m.fim) { const f = F[k]; if (f) solta(f.x, f.y + .4, f.z, ['#dfe6ea', '#b9c4ca'], 8, .6); delete F[k]; } return; } if (m.k && m.f && isFinite(m.f.x + m.f.y + m.f.z)) F[m.k] = { ...m.f, q: 0 }; }
function some(f) { // virou cinza
  const S = M.S, { t, i, n, j } = f, r = K.livre() ? 1e9 : S.t + 900; if (!mede(t, i, n, j)) return; if (t === 'mato') K.mu('mods', i, { ...(S.mods[i] || {}), r: K.livre() ? 1e9 : S.t + 700, g: 1 }); else if (t === 'nat') K.mu('mods', i, { r, g: 1 }); else if (t === 'arv') { const A = arvoreEm(i); A.pl ? K.mu('pl', i, 0) : K.mu('mods', i, { r, tc: A.q.tr > .2 ? 1 : .55 }); } else if (t === 'planta') K.mu('pl', i, 0); else if (t === 'piso') K.mu('piso', i, 0); else if (t === 'borda') K.mu('par', i, 0); else if (t === 'bloco') K.mu('blo', i, coluna(i).filter(b => b[0] !== n)); else if (t === 'jan') K.mu('jan', j, 0);
  else if (t === 'obj') { if (S.obj[i].k === 'galinheiro') for (const b in K.J.bichos) if (K.J.bichos[b].den === i) K.J.bichos[b].den = 0; K.mu('obj', i, 0); } else if (t === 'carro') { const c = S.car[j]; if (c.an) c.an.forEach((b, q) => K.volta(b, c.x + q, c.z)); for (const o in S.car) if (S.car[o].rb === j) K.mu('car', o, { ...S.car[o], rb: 0 }); K.mu('car', j, 0); delete V[j]; }
  K.todos({ t: 'fx', f: 'cinza', x: f.x, z: f.z });
}
let tS = 0, tD = 0; export function queima(dt) { // em todos os aparelhos
  const S = M.S, e = K.eu; let som = 0; tD -= dt; for (const k in F) { const f = F[k]; f.q += dt; if (K.J.dono) { if (f.t === 'mato' && !f.pa && f.q > 1.6 && (f.g || 0) < 4) { f.pa = 1; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = f.i + a + b * W; if (Math.random() < .45) { acende('mato', j, undefined, undefined, (f.g || 0) + 1); const o = natEm(j); if (o && NAT[o.k].peq) acende('nat', j); } } } if (f.q >= f.d) { some(f); K.todos({ t: 'fogo', fim: [k] }); continue; } } else if (f.q > f.d + 3) { delete F[k]; continue; }
    const d = Math.hypot(f.x - e.x, f.z - e.z); if (d < 26 && Math.random() < dt * 5) solta(f.x + (Math.random() - .5) * f.w, f.y + f.h * .8, f.z + (Math.random() - .5) * f.w, ['#4a4a4c', '#77777a', '#ff9a3c'], 1, .8, d < 2.5 ? .45 : 1); if (d < f.w * .5 + .35 && Math.abs((e.py ?? 1) - f.y) < 1.8 && !e.mont) som = 1; }
  if (som && tD <= 0) { tD = .8; K.queimou(); } if (K.J.dono && (tS -= dt) < 0) { tS = .7; const l = Object.values(F); if (l.length) for (const b in K.J.bichos) { const o = K.J.bichos[b]; if (!(o.irado > 0) && !o.den && l.some(f => Math.hypot(f.x - o.x, f.z - o.z) < 4)) o.irado = 1.2; } }
}
// chamas para desenhar: a matriz recebe x, y, z, giro, tamanho e altura
export function chamas(mat, ex, ez) { const o = [], t = M.S.t; for (const k in F) { const f = F[k]; if (Math.hypot(f.x - ex, f.z - ez) > 45) continue; const c = Math.min(1, f.q / 1.2) * clamp((f.d - f.q) / 1.5, .25, 1), ca = f.t === 'carro', n = ca ? 9 : f.h > 1.6 ? 6 : f.w > 1.3 ? 5 : 3; for (let i = 0; i < n; i++) { const a = i * 2.4 + f.x, r = ca ? .35 + (i % 3) * .55 : f.w * .33, tr = 1 + Math.sin(t * 13 + i * 2 + f.x) * .14; o.push(mat(f.x + Math.cos(a) * r, f.y + (ca ? .45 : f.h > 1.6 ? f.h * .16 * i : 0), f.z + Math.sin(a) * r, t * 2 + i, (ca ? .95 : .62) * c * tr, (.45 + Math.min(f.h, 1.6) * .5) * c * tr)); } } return o; }
export const luzes = () => Object.values(F).map(f => ({ x: f.x, z: f.z, y: f.y + .3, l: 6, k: 'queima', s: 1 }));
export function alvoFogo(frente, olha, P) { // o que o isqueiro acende agora
  const e = K.eu, S = M.S, vai = (t, s, i, n, j) => F[chave(t, i, n, j)] ? null : { s: 'Pôr fogo: ' + s, f: () => K.pede({ a: 'queima', t, i, n, j }) }; if (P) { if (P.t === 'obj' && ['vela'].includes(S.obj[P.i] && S.obj[P.i].k)) return null; if (P.t === 'planta' && arvoreEm(P.i)) return vai('arv', P.nome, P.i); return vai(P.t, P.nome, P.i, P.n, P.j); }
  for (const id in S.car) { const v = V[id] || S.car[id], q = VEI[S.car[id].k], dx = e.x + Math.sin(e.ang) * .8 - v.x, dz = e.z + Math.cos(e.ang) * .8 - v.z, X = dx * Math.cos(v.r) - dz * Math.sin(v.r), Z = dx * Math.sin(v.r) + dz * Math.cos(v.r); if (Math.abs(X) < q.l / 2 + .8 && Z < q.frente + .8 && Z > q.tras - .8) return S.car[id].by || S.car[id].ps ? null : vai('carro', q.n, 0, undefined, id); }
  for (const d of [.9, .5, 1.3, 1.8]) { const [x, z] = frente(d), i = (z | 0) * W + (x | 0), A = arvoreEm(i), o = natEm(i); if (A) return vai('arv', NAT[A.k].n, i); if (o && !NAT[o.k].min && !NAT[o.k].pega) return vai('nat', NAT[o.k].n, i); } const [x, z] = frente(Math.max(.8, olha)), i = (z | 0) * W + (x | 0); return temMato(i) ? vai('mato', 'mato', i) : null;
}
export const temFogo = () => { const e = K.eu; for (const k in F) if (Math.hypot(F[k].x - e.x, F[k].z - e.z) < 3.6) return true; return false; };
