/* A ilha: relevo, natureza, onde dá para andar e onde dá para construir. */
import { W, CHAO, INICIO, LAGO, MONTE, NAT, PECAS } from './config.js';
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export function hash(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function ruido(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi), a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
export const N = W * W, ILHOTAS = [[19, 106, 8], [110, 108, 9]];

// distância até a costa: positiva em terra
export function costa(x, z) { const dx = x - 64, dz = z - 64, a = Math.atan2(dz, dx), R = 45 + 5 * Math.sin(a * 3 + 1) + 3 * Math.sin(a * 5 + 2.4) + (ruido(x * .16, z * .16, 3) - .5) * 5; let d = R - Math.hypot(dx, dz); for (const i of ILHOTAS) d = Math.max(d, i[2] - Math.hypot(x - i[0], z - i[1]) + (ruido(x * .3, z * .3, 5) - .5) * 3); return d; }
export const mata = (x, z) => sm((54 - z + (ruido(x * .09, z * .09, 8) - .5) * 14) / 9);
function calcAlt(x, z) {
  const d = costa(x, z); if (d < 0) return Math.max(-6.5, d * (d > -9 ? .3 : .34)) + (d < -3 ? (ruido(x * .22, z * .22, 16) - .5) * 1.1 : 0); let h = sm(d / 7) * CHAO; const f = mata(x, z) * sm((d - 6) / 6); h += f * (ruido(x * .11, z * .11, 12) * 2.1);
  const m = 1 - Math.hypot(x - MONTE.x, z - MONTE.z) / MONTE.r; if (m > 0) h += Math.pow(m, 1.35) * 9 * (.75 + ruido(x * .3, z * .3, 14) * .5);
  const q = 1 - Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz) + (ruido(x * .5, z * .5, 15) - .5) * .12; if (q > 0) h = mix(h, LAGO.rx > 9 ? -3.1 : -1.7, sm(q * 1.75)) + sm(q * 3) * (ruido(x * .3, z * .3, 17) - .5) * .5; return h;
}
export const G1 = W + 1, rel = new Float32Array(G1 * G1); // relevo nos cantos dos blocos
export function alt(x, z) { x = clamp(x, 0, W - .001); z = clamp(z, 0, W - .001); const xi = x | 0, zi = z | 0, fx = x - xi, fz = z - zi, i = zi * G1 + xi; return (rel[i] * (1 - fx) + rel[i + 1] * fx) * (1 - fz) + (rel[i + G1] * (1 - fx) + rel[i + G1 + 1] * fx) * fz; }
export const plano = (x, z) => { const i = z * G1 + x; return Math.abs(rel[i] - CHAO) < .1 && Math.abs(rel[i + 1] - CHAO) < .1 && Math.abs(rel[i + G1] - CHAO) < .1 && Math.abs(rel[i + G1 + 1] - CHAO) < .1; };
export const nat = new Array(N), occ = new Int32Array(N), tap = new Int32Array(N); // occ: objeto construído; tap: tapete ou enfeite baixo
export const comodo = new Int16Array(N); export let casas = []; // cômodos fechados
export const M = { S: null };

export function geraIlha() {
  nat.fill(null);
  for (let z = 0; z <= W; z++) for (let x = 0; x <= W; x++) rel[z * G1 + x] = calcAlt(x, z);
  for (let z = 2; z < W - 2; z++) for (let x = 2; x < W - 2; x++) {
    const i = z * W + x, d = costa(x + .5, z + .5), h = alt(x + .5, z + .5); if (d < 1.2 || h < .12) continue; const r = hash(x, z, 31), q = hash(x, z, 32), f = mata(x, z), mt = Math.hypot(x - MONTE.x, z - MONTE.z) < MONTE.r - 1, ini = Math.hypot(x - INICIO.x, z - INICIO.z); let k = null;
    if (mt) { if (r < .1) k = 'rocha'; else if (r < .16) k = 'ferroN'; else if (r < .19) k = 'capim'; }
    else if (d < 7.5) { if (r < .035 && d > 3) k = 'coqueiro'; else if (r < .055) k = 'graveto'; else if (r < .072) k = 'pedrinha'; else if (r < .076) k = 'rocha'; }
    else if (f > .4) { if (r < .15 * f) k = q < .55 ? 'arvore' : 'arvore2'; else if (r < .17) k = 'acaizeiro'; else if (r < .182) k = 'bananeira'; else if (r < .26) k = 'capim'; else if (r < .275) k = 'moita'; else if (r < .285) k = 'graveto'; else if (r < .292) k = 'rocha'; }
    else { if (r < .013) k = 'arvore'; else if (r < .016) k = 'bananeira'; else if (r < .055) k = 'capim'; else if (r < .067) k = 'moita'; else if (r < .076) k = 'graveto'; else if (r < .085) k = 'pedrinha'; else if (r < .091) k = 'rocha'; }
    if (k && NAT[k].s && ini < 5) k = null; if (k) nat[i] = { k };
  }
  for (const c of ILHOTAS) { const i = (c[1] | 0) * W + c[0]; nat[i] = { k: 'ferroN' }; nat[i + 2] = { k: 'ferroN' }; nat[i - W * 2] = { k: 'ferroN' }; nat[i - 3] = { k: 'acaizeiro' }; nat[i + W * 3] = { k: 'coqueiro' }; } nat.pronta = 1;
}
export function natEm(i) { const S = M.S; if (S) { if (occ[i] || S.piso[i] || S.pl[i]) return null; const m = S.mods[i]; if (m && !m.vz) return null; } return nat[i] || null; }

// mato rasteiro (o capim baixo que enfeita o chão). S.mods[i].g marca onde foi roçado
export const temMato = i => { const S = M.S, h = alt(i % W + .5, (i / W | 0) + .5); return h > .82 && h < 4 && !S.piso[i] && !S.pl[i] && !occ[i] && !(S.mods[i] && S.mods[i].g) && !natEm(i); };
// árvore em pé nesta casa, nativa ou plantada: { k tipo, q regras, e tamanho, a giro, pl plantada }
export function arvoreEm(i) { const n = natEm(i), x = i % W, z = i / W | 0; if (n) return NAT[n.k].tomba ? { k: n.k, q: NAT[n.k], e: .85 + hash(x, z, 42) * .4, a: hash(x, z, 41) * 6.28, fr: !(M.S.mods[i] && M.S.mods[i].vz > M.S.t) } : null; const l = M.S.pl[i], p = l && PECAS[l.k]; if (!p || !p.arv) return null; const c = (M.S.t - l.t) / p.dur; return c < .5 ? null : { k: p.arv, q: NAT[p.arv], e: .55 + Math.min(1, c) * .45, a: hash(i, 1, 2) * 6.28, pl: 1, fr: c >= 1 && !(l.vz > M.S.t) }; }

// o lago cresceu: só fica grande se não houver nada construído onde a água entraria
export function preparaLago(S) { if (S.lg == null) { S.lg = 1; const no = i => { const x = i % W + .5, z = (i / W | 0) + .5; return Math.hypot((x - 77) / 13.5, (z - 71) / 10) < 1; }; for (const T of ['piso', 'obj', 'pl']) for (const i in S[T]) if (no(+i)) S.lg = 0; for (const e in S.par) if (no(e >> 1)) S.lg = 0; } const g = S.lg ? 12 : 7; if (LAGO.rx === g && nat.pronta) return false; if (S.lg) Object.assign(LAGO, { x: 77, z: 71, rx: 12, rz: 8.5 }); else Object.assign(LAGO, { x: 76, z: 72, rx: 7, rz: 5 }); geraIlha(); return true; }

/* ---- blocos: S.blo[coluna] = lista de [nível, tipo, giro]. Cada nível tem meio metro e o nível 0 fica no chão plano ---- */
export const yN = n => CHAO + n * .5, coluna = i => (M.S && M.S.blo && M.S.blo[i]) || VAZIO; const VAZIO = [];
const sobeT = (r, x, z) => { const fx = x - Math.floor(x), fz = z - Math.floor(z); return r === 1 ? fx : r === 2 ? fz : r === 3 ? 1 - fx : 1 - fz; };
export function topoB(b, x, z) { const y = yN(b[0]); return b[1] === 'escada' ? y + (sobeT(b[2], x, z) > .5 ? 1 : .5) : b[1] === 'telha' ? y + .1 + .5 * sobeT(b[2], x, z) : y + PECAS[b[1]].u * .5; }
export const nivelTopo = i => { let m = Math.ceil((alt(i % W + .5, (i / W | 0) + .5) - CHAO) / .5 - .3); for (const b of coluna(i)) m = Math.max(m, b[0] + PECAS[b[1]].u); return m; };
export const blocoEm = (i, n) => coluna(i).find(b => n >= b[0] && n < b[0] + PECAS[b[1]].u);
export function apoio(x, z, h, r = .2) { let m = -99; for (const [a, b] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) { const X = x + a, Z = z + b; for (const q of coluna((Z | 0) * W + (X | 0))) { const t = topoB(q, X, Z); if (t <= h + .56 && t > m) m = t; } } return m; }
export function tetoB(x, z, h) { let m = 99; for (const q of coluna((z | 0) * W + (x | 0))) { const y = yN(q[0]); if (y > h + .9 && y < m) m = y; } return m; }
function bateB(x, z, r, h, alto) { for (let Z = Math.floor(z - r); Z <= Math.floor(z + r); Z++) for (let X = Math.floor(x - r); X <= Math.floor(x + r); X++) for (const q of coluna(Z * W + X)) { const y = yN(q[0]); if (y >= h + alto) continue; const px = clamp(x, X + .001, X + .999), pz = clamp(z, Z + .001, Z + .999); if (topoB(q, px, pz) <= h + .56) continue; if (PECAS[q[1]].fino) { if (Math.hypot(X + .5 - x, Z + .5 - z) < .2 + r) return true; } else return true; } return false; }
const murado = i => { const c = coluna(i); return c.length > 1 && c.some(b => b[0] < 2 && b[0] + PECAS[b[1]].u > 0 && !PECAS[b[1]].fino) && c.some(b => b[0] < 4 && b[0] + PECAS[b[1]].u > 2 && !PECAS[b[1]].fino); };
// raio do olhar contra blocos e chão: devolve o bloco tocado e a célula vizinha livre
export function raioB(ox, oy, oz, dx, dy, dz, max) { let ux = -1, un = 0, i0 = -1; for (let t = .1; t < max; t += .04) { const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t; if (x < 2 || z < 2 || x > W - 2 || z > W - 2) return null; const i = (z | 0) * W + (x | 0), n = Math.floor((y - CHAO) / .5 + 1e-6), b = blocoEm(i, n); if (b) return { i, b, p: ux >= 0 ? [ux, un] : null, x, y, z }; if (y <= alt(x, z)) return { i, chao: 1, p: [i, Math.max(n, Math.ceil((alt((i % W) + .5, (i / W | 0) + .5) - CHAO) / .5 - .3))], x, y, z }; ux = i; un = n; } return null; }

/* ---- bordas: e = bloco*2 + (0 lado norte, 1 lado oeste) ---- */
export const borda = (x, z, o) => (z * W + x) * 2 + o;
export function refaz() { occ.fill(0); tap.fill(0); const S = M.S; for (const i in S.obj) marca(+i, S.obj[i], +i + 1); refazCasas(); }
export function dim(o) { const p = PECAS[o.k], w = p.w || 1, h = p.h || 1; return o.r & 1 ? [h, w] : [w, h]; }
export function marca(i, o, v) { const p = PECAS[o.k], [w, h] = dim(o), a = p.plano || !p.s ? tap : occ; for (let b = 0; b < h; b++) for (let c = 0; c < w; c++) a[i + b * W + c] = v; }
export function objEm(i) { const S = M.S, v = occ[i] || tap[i]; return v ? [v - 1, S.obj[v - 1]] : null; }
const VIZ = i => [[i * 2, i - W], [i * 2 + 1, i - 1], [(i + W) * 2, i + W], [(i + 1) * 2 + 1, i + 1]];
export function refazCasas() { // acha cômodos cercados de paredes: esses ganham telhado
  const S = M.S; comodo.fill(0); casas = []; const visto = new Uint8Array(N); let id = 0; const fecha = e => S.par[e] && PECAS[S.par[e].k].par;
  for (const s in S.piso) { const s0 = +s; if (visto[s0] || murado(s0)) continue; const fila = [s0], cel = []; visto[s0] = 1; let ok = true, porta = 0, alv = 0, tot = 0, bl = 0; while (fila.length) { const i = fila.pop(); cel.push(i); for (const [e, j] of VIZ(i)) { if (fecha(e)) { const p = PECAS[S.par[e].k]; tot++; if (p.alv) alv++; if (p.abre) porta = 1; continue; } if (murado(j)) { tot++; alv++; bl = 1; continue; } if (!S.piso[j]) { ok = false; continue; } if (!visto[j]) { visto[j] = 1; fila.push(j); } } }
    if (ok) { id++; cel.forEach(i => comodo[i] = id); casas.push({ id, cel, porta, bl, alv: alv > tot / 2 }); } }
  return casas;
}
/* quem: 0 jogador, 1 bicho, 2 jangada, 3 montado */
export function bate(x, z, r, quem, h) { // h: altura dos pés, para passar por cima do que é baixo
  if (x < 1.5 || z < 1.5 || x > W - 1.5 || z > W - 1.5) return true; const hc = alt(x, z); if (quem === 2) return hc > -.28; if ((quem === 1 ? hc < -.02 : quem === 3 ? hc < -.9 : 0) || hc > 7.2) return true; const pe = h == null ? hc : h; if (bateB(x, z, r, pe, quem === 1 ? .9 : 1.62)) return true; const alto = pe - hc; const S = M.S, cx = x | 0, cz = z | 0;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const X = cx + a, Z = cz + b, i = Z * W + X; if (occ[i] && alto < 1.4) { const px = clamp(x, X, X + 1), pz = clamp(z, Z, Z + 1); if (Math.hypot(px - x, pz - z) < r - .04) return true; }
    const n = natEm(i); if (n && NAT[n.k].s && Math.hypot(X + .5 - x, Z + .5 - z) < NAT[n.k].s + r) return true; const pl = S.pl[i]; if (pl && PECAS[pl.k].arv && Math.hypot(X + .5 - x, Z + .5 - z) < .25 + r) return true;
    for (let o = 0; o < 2; o++) { const w = S.par[i * 2 + o]; if (!w || (PECAS[w.k].abre && quem !== 1) || alto > (PECAS[w.k].par ? 2.2 : .95)) continue; const px = o ? X : clamp(x, X, X + 1), pz = o ? clamp(z, Z, Z + 1) : Z; if (Math.hypot(px - x, pz - z) < r + .05) return true; }
  } return false;
}
export function podePor(k, x, z, r, n) { // devolve '' se pode ou o motivo
  const p = PECAS[k], S = M.S, i = z * W + x; if (x < 2 || z < 2 || x > W - 4 || z > W - 4) return 'Longe demais';
  if (p.t === 'jangada') return alt(x + .5, z + .5) < -.35 ? '' : 'Precisa ser na água';
  if (p.t === 'bloco') { const y = yN(n), a = alt(x + .5, z + .5); if (n > 23) return 'Alto demais'; if (n < -12 || y + p.u * .5 < a + .06) return 'Dentro da terra'; if (dura(i) && y < a + 5) return 'Tire a árvore ou pedra antes'; if (S.pl[i] && y < a + 1.5) return 'Tem planta aqui'; if (occ[i] && y < a + 1.9) return 'Tem algo aqui'; for (let q = 0; q < p.u; q++) if (blocoEm(i, n + q)) return 'Já tem bloco aqui'; if (y > a + .55 && !p.telha) { let ok = S.piso[i] && n < 2; if (blocoEm(i, n - 1) || blocoEm(i, n + p.u)) ok = 1; for (const j of [i - 1, i + 1, i - W, i + W]) if (coluna(j).some(b => b[0] <= n + p.u && b[0] + PECAS[b[1]].u >= n)) ok = 1; for (const [e] of VIZ(i)) if (S.par[e] && PECAS[S.par[e].k].par && n <= 5) ok = 1; if (!ok) return 'Precisa encostar em outra peça'; } return ''; }
  const cheio = j => coluna(j).some(b => b[0] < 3 && b[0] + PECAS[b[1]].u > 0);
  const chao = (X, Z) => p.livre ? alt(X + .5, Z + .5) > .2 && alt(X + .5, Z + .5) < 6 : plano(X, Z);
  if (p.t === 'borda') { if (S.par[i * 2 + r % 2] && S.par[i * 2 + r % 2].k === k) return 'Já tem'; const j = r % 2 ? i - 1 : i - W; if (p.par && !S.piso[i] && !S.piso[j]) return 'Parede vai na beira do piso'; return chao(x, z) || (r % 2 ? chao(x - 1, z) : chao(x, z - 1)) ? '' : 'Terreno inclinado'; }
  if (p.t === 'piso') { if (S.piso[i] && S.piso[i].k === k) return 'Já tem'; if (occ[i] && !S.piso[i]) return 'Tem algo aqui'; if (S.pl[i]) return 'Tem planta aqui'; return chao(x, z) && !dura(i) ? '' : dura(i) ? 'Tire a árvore ou pedra antes' : 'Terreno inclinado'; }
  if (p.t === 'planta') { if ((S.piso[i] && S.piso[i].k !== 'canteiro') || occ[i] || tap[i] || S.pl[i] || cheio(i)) return 'Já tem algo aqui'; if (dura(i)) return 'Tire a árvore ou pedra antes'; return alt(x + .5, z + .5) > .75 && alt(x + .5, z + .5) < 4 ? '' : 'Aqui a terra não presta'; }
  const [w, h] = dim({ k, r }); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const X = x + a, Z = z + b, j = Z * W + X; if (!chao(X, Z)) return 'Terreno inclinado'; if (S.pl[j]) return 'Tem planta aqui'; if (cheio(j)) return 'Tem bloco aqui'; if (dura(j)) return 'Tire a árvore ou pedra antes'; if (p.plano || !p.s ? tap[j] : occ[j]) return 'Já tem algo aqui'; if (a && S.par[j * 2 + 1]) return 'Tem parede no meio'; if (b && S.par[j * 2]) return 'Tem parede no meio'; if (p.casa && S.piso[j]) return 'Isso fica fora de casa'; } return '';
}
const dura = i => { const n = natEm(i); return n && NAT[n.k].s; };
export const alturaPe = (x, z) => { const S = M.S; return S && S.piso[(z | 0) * W + (x | 0)] ? CHAO + .12 : alt(x, z); };
export function achaChao(x, z, R) { for (let r = 0; r <= R; r += .5) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!bate(X, Z, .3, 0) && alt(X, Z) > .1) return [X, Z]; } return null; }
