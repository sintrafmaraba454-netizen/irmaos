/* A ilha: relevo, natureza, onde dá para andar e onde dá para construir. */
import { W, W0, W1, MORROSC, CURSOSC, CIDADE, CHAO, INICIO, LAGO, MONTE, NAT, PECAS, MORROS, CURSOS, LAGOA, TOCA0, DIA, CLARO } from './config.js';
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export function hash(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function ruido(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi), a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
export const N = W * W, ILHOTAS = [[19, 106, 8], [110, 108, 9]];

// distância até a costa: positiva em terra. V = ilha antiga, N = terra firme
export function costaV(x, z) { const dx = x - 64, dz = z - 64, a = Math.atan2(dz, dx), R = 45 + 5 * Math.sin(a * 3 + 1) + 3 * Math.sin(a * 5 + 2.4) + (ruido(x * .16, z * .16, 3) - .5) * 5; let d = R - Math.hypot(dx, dz); for (const i of ILHOTAS) d = Math.max(d, i[2] - Math.hypot(x - i[0], z - i[1]) + (ruido(x * .3, z * .3, 5) - .5) * 3); return d; }
export function costaN(x, z) { const n = (ruido(x * .045, z * .045, 71) - .5) * 22 + (ruido(x * .16, z * .16, 72) - .5) * 5, q = ((z - 68) / 15) ** 4, xo = 141 - 46 * Math.exp(-q) - 100 * sm((z - 158) / 45); return Math.min(x - xo + n, W1 - 17 - x + n * .6, z - 15 + n * .6, W1 - 17 - z + n * .6); }
// C = terra da cidade, em L, separada da antiga por um canal
const longeC = (x, z) => x < 296 && z < 296;
export function costaC(x, z) { if (longeC(x, z)) return -99; const n = (ruido(x * .045, z * .045, 91) - .5) * 15 + (ruido(x * .16, z * .16, 92) - .5) * 4, a = Math.min(x - 341, W - 17 - x, z - 17, W - 17 - z), b = Math.min(z - 341, W - 17 - z, x - 17, W - 17 - x); return Math.max(a, b) + n; }
const ehC = (x, z) => x > 318 || z > 318; // daqui para lá valem as regras da terra nova
// 1 no terreno plano da cidade, 0 longe dela
export const naCidade = (x, z, m = 14) => 1 - sm(Math.hypot(Math.max(CIDADE.x0 - x, 0, x - CIDADE.x1), Math.max(CIDADE.z0 - z, 0, z - CIDADE.z1)) / m);
export const costa = (x, z) => x < 152 && z < 152 ? Math.max(costaV(x, z), costaN(x, z)) : Math.max(costaN(x, z), costaC(x, z));
const mataV = (x, z) => sm((54 - z + (ruido(x * .09, z * .09, 8) - .5) * 14) / 9);
const mataN = (x, z) => sm((ruido(x * .021, z * .021, 61) * .75 + ruido(x * .06, z * .06, 62) * .25 - .33) / .1) * (1 - Math.exp(-(((x - 122) / 26) ** 4) - ((z - 68) / 17) ** 4));
const mataC = (x, z) => sm((ruido(x * .021, z * .021, 61) * .7 + ruido(x * .06, z * .06, 62) * .3 - .3) / .1) * (1 - naCidade(x, z, 22));
// onde a mata fecha: copa junta e quase sem luz
export const fechada = (x, z) => ehC(x, z) ? sm((ruido(x * .024, z * .024, 95) - .42) / .12) * mataC(x, z) : x < 120 && z < 150 ? sm((ruido(x * .05, z * .05, 96) - .5) / .14) * mata(x, z) : sm((ruido(x * .03, z * .03, 96) - .5) / .12) * mata(x, z);
export const mata = (x, z) => { if (ehC(x, z)) return mataC(x, z); const k = z > 150 ? 1 : sm((x - 104) / 14); return k <= 0 ? mataV(x, z) : k >= 1 ? mataN(x, z) : mix(mataV(x, z), mataN(x, z), k); };
// rio, igarapé e lagoa: [quanto está para dentro da margem, fundo]
export function rio(x, z) {
  const C = ehC(x, z), cs = C ? CURSOSC : CURSOS; if (x < 104 && !C) return SECO; let m = -99, f = 0; const X = x + (ruido(x * .05, z * .05, 73) - .5) * 20, Z = z + (ruido(x * .05, z * .05, 74) - .5) * 20;
  for (const c of cs) for (let i = 0, n = c.p.length - 1; i < n; i++) { const [ax, az] = c.p[i], [bx, bz] = c.p[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((X - ax) * dx + (Z - az) * dz) / (dx * dx + dz * dz), 0, 1), q = mix(c.a, c.b, (i + t) / n) - Math.hypot(X - ax - dx * t, Z - az - dz * t); if (q > m) { m = q; f = c.f; } }
  if (C) return [m, f]; const q = LAGOA.r - Math.hypot((X - LAGOA.x) * .8, Z - LAGOA.z); if (q > m) { m = q; f = LAGOA.f; } return [m, f];
}
const SECO = [-99, 0];
export const noMonte = (x, z) => Math.hypot(x - MONTE.x, z - MONTE.z) < 16, verdeAte = (x, z) => noMonte(x, z) ? 4 : 11; // até que altura cresce mato
function altV(x, z, d) {
  let h = sm(d / 7) * CHAO; const f = mataV(x, z) * sm((d - 6) / 6); h += f * (ruido(x * .11, z * .11, 12) * 2.1);
  const m = 1 - Math.hypot(x - MONTE.x, z - MONTE.z) / MONTE.r; if (m > 0) h += Math.pow(m, 1.35) * 9 * (.75 + ruido(x * .3, z * .3, 14) * .5);
  const q = 1 - Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz) + (ruido(x * .5, z * .5, 15) - .5) * .12; if (q > 0) h = mix(h, LAGO.rx > 9 ? -3.1 : -1.7, sm(q * 1.75)) + sm(q * 3) * (ruido(x * .3, z * .3, 17) - .5) * .5; return h;
}
function altN(x, z, d, k) { const r = rio(x, z), seco = sm((-r[0] - 2) / 11) * k, f = mataN(x, z) * sm((d - 6) / 9) * seco; let h = sm(d / 7) * CHAO + f * (Math.max(0, ruido(x * .026, z * .026, 75) - .25) * 4.6 + ruido(x * .11, z * .11, 12) * 1.1); for (const [mx, mz, mr, ma] of MORROS) { const m = 1 - Math.hypot(x - mx, z - mz) / mr; if (m > 0) h += sm(m) * ma * (.8 + ruido(x * .07, z * .07, 76) * .4) * seco; } if (r[0] > -1.4) h = mix(h, -r[1] - (ruido(x * .3, z * .3, 17) - .5) * .5, sm((r[0] + 1.4) / 4)); return h; }
function altC(x, z, d) { const r = rio(x, z), seco = sm((-r[0] - 2) / 11), ci = naCidade(x, z), f = mataC(x, z) * sm((d - 6) / 9) * seco; let h = sm(d / 7) * CHAO + f * (Math.max(0, ruido(x * .026, z * .026, 75) - .25) * 5 + ruido(x * .11, z * .11, 12) * 1.1); for (const [mx, mz, mr, ma] of MORROSC) { const m = 1 - Math.hypot(x - mx, z - mz) / mr; if (m > 0) h += sm(m) * ma * (.8 + ruido(x * .07, z * .07, 76) * .4) * seco; } if (ci > 0) h = mix(h, CHAO, sm(ci * 1.6) * sm(d / 7)); if (r[0] > -1.4 && ci < .5) h = mix(h, -r[1] - (ruido(x * .3, z * .3, 17) - .5) * .5, sm((r[0] + 1.4) / 4)); return h; }
function calcAlt(x, z) {
  if (!longeC(x, z)) { const c = costaC(x, z); if (c > 0 && c > costaN(x, z)) return altC(x, z, c); }
  const v = x < 152 && z < 152 ? costaV(x, z) : -99; if (v >= 7) return altV(x, z, v); const n = costaN(x, z), d = Math.max(v, n, costaC(x, z));
  if (d < 0) return Math.max(-6.5, d * (d > -9 ? .3 : .34)) + (d < -3 ? (ruido(x * .22, z * .22, 16) - .5) * 1.1 : 0);
  const hv = v > 0 ? altV(x, z, v) : -99; return n > 0 ? Math.max(hv, altN(x, z, n, sm(-v / 9))) : hv;
}
export const G1 = W + 1, rel = new Float32Array(G1 * G1); // relevo nos cantos dos blocos
export function alt(x, z) { x = clamp(x, 0, W - .001); z = clamp(z, 0, W - .001); const xi = x | 0, zi = z | 0, fx = x - xi, fz = z - zi, i = zi * G1 + xi; return (rel[i] * (1 - fx) + rel[i + 1] * fx) * (1 - fz) + (rel[i + G1] * (1 - fx) + rel[i + G1 + 1] * fx) * fz; }
export const plano = (x, z) => { const i = z * G1 + x; return Math.abs(rel[i] - CHAO) < .1 && Math.abs(rel[i + 1] - CHAO) < .1 && Math.abs(rel[i + G1] - CHAO) < .1 && Math.abs(rel[i + G1 + 1] - CHAO) < .1; };
export const relB = new Float32Array(G1 * G1), viaC = new Uint8Array(N); // relB: relevo original; viaC: 1 trilha, 2 estrada, 3 asfalto
export const nat = new Array(N), occ = new Int32Array(N), tap = new Int32Array(N); // occ: objeto construído; tap: tapete ou enfeite baixo
export const comodo = new Int16Array(N); export let casas = []; // cômodos fechados
export const M = { S: null }, MALHA = { vila: 1, fora: [], assenta: null, perto: null, limpa: null }; // estradas que já vêm no mundo (cidade.js)

const doc = new Uint8Array(G1 * G1); // onde a água é doce, na terra firme
// buraco cavado longe da água fica seco: 1 nos cantos do terreno onde não entra água
export const seco = new Uint8Array(G1 * G1), enxuto = (x, z) => seco[clamp(Math.round(z), 0, W) * G1 + clamp(Math.round(x), 0, W)] > 0, molhado = (x, z) => alt(x, z) < 0 && !enxuto(x, z); let secos = [];
export function vejaSecos() { // devolve os cantos que mudaram. Buraco que encosta em água de verdade enche
  const ja = new Set(), novo = new Set(), mud = []; for (const k in M.S.tr) { const j0 = +k; if (ja.has(j0) || rel[j0] >= .02 || relB[j0] <= 0) continue; const pi = [j0], gr = []; let agua = 0; ja.add(j0); while (pi.length) { const j = pi.pop(); gr.push(j); for (const d of [1, -1, G1, -G1]) { const v = j + d; if (rel[v] >= .02 || ja.has(v)) continue; if (relB[v] <= 0) { agua = 1; continue; } ja.add(v); pi.push(v); } } if (!agua) gr.forEach(j => novo.add(j)); }
  for (const j of secos) if (!novo.has(j)) { seco[j] = 0; mud.push(j); } for (const j of novo) if (!seco[j]) { seco[j] = 1; mud.push(j); } secos = [...novo]; return mud;
}
export const doce = (x, z, f = 1.3) => !enxuto(x, z) && doceB(x, z, f), doceB = (x, z, f) => Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz) < f || doc[clamp(Math.round(z), 0, W) * G1 + clamp(Math.round(x), 0, W)] > 127, docG = doc;
export const natT = [], TL = 32, NT = Math.ceil(W / TL), ladr = i => ((i / W | 0) / TL | 0) * NT + (i % W / TL | 0); // o mapa em ladrilhos de 32 metros
// quem já construiu onde fica a toca da ilha antiga continua com o terreno de antes
export function tocaLivre(S) { const t = tocas.find(t => t.id === 0); if (!t) return; const p = i => Math.hypot(i % W - t.x, (i / W | 0) - t.z) < 9; if (['piso', 'obj', 'pl', 'blo'].some(T => Object.keys(S[T]).some(i => p(+i))) || Object.keys(S.par).some(e => p(e >> 1))) tocas.desfaz(); }
export function geraIlha() {
  nat.fill(null); natT.length = 0; for (let i = 0; i < NT * NT; i++) natT.push([]);
  for (let z = 0; z <= W; z++) for (let x = 0; x <= W; x++) { const i = z * G1 + x; rel[i] = calcAlt(x, z); doc[i] = ehC(x, z) ? 255 * sm((costaC(x, z) - 5) / 9) : x > 104 ? 255 * sm((costaN(x, z) - 5) / 9) * (x < 152 && z < 152 && costaV(x, z) > -4 ? 0 : 1) : 0; }
  for (let z = 2; z < W - 2; z++) for (let x = 2; x < W - 2; x++) {
    const i = z * W + x, dv = x < W0 && z < W0 ? costaV(x + .5, z + .5) : -9, h = alt(x + .5, z + .5); if (h < .12) continue; const r = hash(x, z, 31), q = hash(x, z, 32); let k = null;
    if (dv >= 1.2) { // ilha antiga: igual sempre foi
      const d = dv, f = mataV(x, z), mt = Math.hypot(x - MONTE.x, z - MONTE.z) < MONTE.r - 1, ini = Math.hypot(x - INICIO.x, z - INICIO.z);
      if (mt) { if (r < .1) k = 'rocha'; else if (r < .16) k = 'ferroN'; else if (r < .19) k = 'capim'; }
      else if (d < 7.5) { if (r < .035 && d > 3) k = 'coqueiro'; else if (r < .055) k = 'graveto'; else if (r < .072) k = 'pedrinha'; else if (r < .076) k = 'rocha'; }
      else if (f > .4) { if (r < .15 * f) k = q < .55 ? 'arvore' : 'arvore2'; else if (r < .17) k = 'acaizeiro'; else if (r < .182) k = 'bananeira'; else if (r < .26) k = 'capim'; else if (r < .275) k = 'moita'; else if (r < .285) k = 'graveto'; else if (r < .292) k = 'rocha'; }
      else k = campo(r); if (k && NAT[k].s && ini < 5) k = null;
    } else { const nv = ehC(x, z), d = nv ? costaC(x + .5, z + .5) : costaN(x + .5, z + .5); if (d < 1.2) continue; const f = nv ? mataC(x, z) : mataN(x, z), ag = rio(x, z)[0]; if (nv && naCidade(x, z, 6) > .3) { if (r < .012) nat[i] = { k: 'capim' }; continue; }
      if (d < 7.5) { if (r < .03 && d > 3) k = 'coqueiro'; else if (r < .048) k = 'graveto'; else if (r < .06) k = 'pedrinha'; else if (r < .064) k = 'rocha'; }
      else if (h > 8) k = r < .03 ? 'rocha' : r < .05 ? 'ferroN' : r < .08 ? 'arvore' : r < .2 ? 'capim' : null;
      else if (nv && f > .6 && hash(x, z, 33) < fechada(x, z) * .13) k = q < .3 ? 'arvore' : q < .62 ? 'arvore2' : q < .7 ? 'castanheira' : q < .85 ? 'samambaia' : 'heliconia'; // mata fechada: as copas se encostam
      else if (f > .4) { // floresta amazônica: poucas árvores gigantes, muitas médias e o chão cheio de samambaia
        if (r < .0045 && ag < -5) k = 'samauma'; else if (r < .011 && ag < -3) k = 'castanheira'; else if (r < .066) k = q < .45 ? 'arvore' : 'arvore2'; else if (r < (ag > -9 ? .115 : .076)) k = 'acaizeiro'; else if (r < .125) k = ag > -9 && r > .119 ? 'bananeira' : r > .122 ? 'bananeira' : null; else if (r < .2) k = 'samambaia'; else if (r < .235) k = 'heliconia'; else if (r < .265) k = 'capim'; else if (r < .275) k = 'moita'; else if (r < .284) k = 'graveto'; else if (r < .288) k = 'rocha'; }
      else k = campo(r); }
    if (k) nat[i] = { k };
  }
  for (const c of ILHOTAS) { const i = (c[1] | 0) * W + c[0]; nat[i] = { k: 'ferroN' }; nat[i + 2] = { k: 'ferroN' }; nat[i - W * 2] = { k: 'ferroN' }; nat[i - 3] = { k: 'acaizeiro' }; nat[i + W * 3] = { k: 'coqueiro' }; }
  fazTocas(); if (MALHA.assenta) MALHA.assenta(rel, nat); MALHA.k = MALHA.vila + MALHA.fora.join();
  for (let i = 0; i < N; i++) if (nat[i]) { if (NAT[nat[i].k].raio > 5) for (const j of [i - 1, i + 1, i - W, i + W, i - W - 1, i - W + 1, i + W - 1, i + W + 1]) nat[j] = null; if (nat[i]) natT[ladr(i)].push(i); } for (const l of natT) for (let k = l.length - 1; k >= 0; k--) if (!nat[l[k]]) l.splice(k, 1); nat.pronta = 1; relB.set(rel);
}
// tocas de onça: pedras em volta de um buraco. t.r = para onde a entrada olha
export const tocas = []; const PAR = [[-1.35, -.2], [1.35, -.2], [-1.05, -1.15], [1.05, -1.15], [0, -1.6]].map(p => [...p, .72]);
function fazTocas() {
  tocas.length = 0; const poe = (x, z, id) => { let m = 0, n = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { m += rel[(z + b) * G1 + x + a]; n++; } m /= n; for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) { const d = Math.hypot(a, b); if (d < 5.6) { const j = (z + b) * G1 + x + a; rel[j] = mix(m, rel[j], sm((d - 3) / 2.6)); } if (d < 3.6) nat[(z + b) * W + x + a] = null; } let r = 0, md = 99; for (let k = 0; k < 8; k++) { const a = k * .785, h = Math.abs(alt(x + Math.sin(a) * 6, z + Math.cos(a) * 6) - m); if (h < md - .05) { md = h; r = a; } } tocas.push({ id, x: x + .001, z: z + .001, r }); };
  let mx = null, mn = 9; for (let b = -8; b <= 8; b++) for (let a = -8; a <= 8; a++) { const x = TOCA0[0] + a, z = TOCA0[1] + b; let s = 0; for (const [p, q] of [[-3, 0], [3, 0], [0, 3], [0, -3]]) s += Math.abs(alt(x + p, z + q) - alt(x, z)); if (costaV(x, z) > 11 && s < mn) { mn = s; mx = [x, z]; } } if (mx) { const r0 = rel.slice(), n0 = nat.slice(); poe(mx[0], mx[1], 0); tocas.desfaz = () => { for (let i = 0; i < rel.length; i++) { const x = i % G1, z = i / G1 | 0; if (Math.hypot(x - mx[0], z - mx[1]) < 7) relB[i] = r0[i]; } for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const i = (mx[1] + b) * W + mx[0] + a; if (n0[i] && !nat[i]) { nat[i] = n0[i]; natT[ladr(i)].push(i); } } const k = tocas.findIndex(t => t.id === 0); if (k >= 0) tocas.splice(k, 1); nat.pronta = 0; }; }
  for (let k = 0; k < 400 && tocas.length < 9; k++) { const x = 20 + hash(k, 1, 301) * (W1 - 40) | 0, z = 20 + hash(k, 2, 301) * (W1 - 40) | 0; if (costaN(x, z) < 14 || (x < 152 && z < 152 && costaV(x, z) > -14) || mataN(x, z) < .9 || rio(x, z)[0] > -9 || alt(x, z) > 7.5 || Math.abs(alt(x + 4, z) - alt(x - 4, z)) + Math.abs(alt(x, z + 4) - alt(x, z - 4)) > 2 || tocas.some(t => Math.hypot(t.x - x, t.z - z) < 58)) continue; poe(x, z, tocas.length); }
  for (let k = 0; k < 500 && tocas.length < 15; k++) { const x = 20 + hash(k, 1, 302) * (W - 40) | 0, z = 20 + hash(k, 2, 302) * (W - 40) | 0; if (!ehC(x, z) || costaC(x, z) < 14 || mataC(x, z) < .9 || rio(x, z)[0] > -9 || alt(x, z) > 7.5 || Math.abs(alt(x + 4, z) - alt(x - 4, z)) + Math.abs(alt(x, z + 4) - alt(x, z - 4)) > 2 || (MALHA.perto && MALHA.perto(x, z, 16)) || tocas.some(t => Math.hypot(t.x - x, t.z - z) < 62)) continue; poe(x, z, tocas.length); }
}
const bateToca = (x, z, r) => { for (const t of tocas) { const dx = x - t.x, dz = z - t.z; if (dx * dx + dz * dz > 12) continue; const c = Math.cos(t.r), s = Math.sin(t.r), X = dx * c - dz * s, Z = dx * s + dz * c; for (const p of PAR) if (Math.hypot(X - p[0], Z - p[1]) < p[2] + r) return true; } return false; };
const campo = r => r < .013 ? 'arvore' : r < .016 ? 'bananeira' : r < .055 ? 'capim' : r < .067 ? 'moita' : r < .076 ? 'graveto' : r < .085 ? 'pedrinha' : r < .091 ? 'rocha' : null;
// mundo salvo antes do mapa grande: cada casa ganha o número novo, sem sair do lugar
export function migra(S) {
  if (S.w === W) return false; const w0 = S.w || W0, m = i => (i / w0 | 0) * W + i % w0; for (const T of ['piso', 'obj', 'pl', 'blo', 'mods', 'sol', 'un', 'nin']) { const a = S[T] || {}, b = S[T] = {}; for (const i in a) b[m(+i)] = a[i]; }
  { const a = S.par || {}, b = S.par = {}; for (const e in a) b[m(e >> 1) * 2 + (e & 1)] = a[e]; } for (const k in S.bic) if (S.bic[k].ca) S.bic[k].ca = m(S.bic[k].ca); { const a = S.tr || {}, b = S.tr = {}, g = w0 + 1; for (const j in a) b[(j / g | 0) * G1 + j % g] = a[j]; } S.w = W; S.v = 2; if (w0 === W0) S.mg = 1; return true;
}
// depois de gerar: nada da terra nova nasce em cima do que já estava construído, e jangada não fica em terra
export function acerta(S) { if (!S.mg) return; delete S.mg; const viz = i => { for (const j of [i, i - 1, i + 1, i - W, i + W]) if (nat[j] && costaV(j % W + .5, (j / W | 0) + .5) < 1.2) S.mods[j] = { r: 1e9 }; }; for (const T of ['piso', 'obj', 'pl', 'blo']) for (const i in S[T]) viz(+i); for (const e in S.par) viz(e >> 1); for (const k in S.jan) { const j = S.jan[k]; for (let r = 0; r < 40 && alt(j.x, j.z) > -.5; r++) for (let a = 0; a < 12; a++) { const x = j.x + Math.cos(a / 12 * 6.28) * r, z = j.z + Math.sin(a / 12 * 6.28) * r; if (x > 4 && z > 4 && alt(x, z) < -.6) { j.x = +x.toFixed(1); j.z = +z.toFixed(1); break; } } } }
export function natEm(i) { const S = M.S; if (S) { if (occ[i] || S.piso[i] || S.pl[i] || viaC[i] || S.sol[i]) return null; const m = S.mods[i]; if (m && !m.vz) return null; } return nat[i] || null; }

// mato rasteiro (o capim baixo que enfeita o chão). S.mods[i].g marca onde foi roçado
export const temMato = i => { const S = M.S, h = alt(i % W + .5, (i / W | 0) + .5); return h > .82 && h < verdeAte(i % W, i / W | 0) && !S.piso[i] && !S.pl[i] && !occ[i] && !viaC[i] && !S.sol[i] && !(S.mods[i] && S.mods[i].g) && !natEm(i); };
// árvore em pé nesta casa, nativa ou plantada: { k tipo, q regras, e tamanho, a giro, pl plantada }
export function arvoreEm(i) { const n = natEm(i), x = i % W, z = i / W | 0; if (n) return NAT[n.k].tomba ? { k: n.k, q: NAT[n.k], e: .85 + hash(x, z, 42) * .4, a: hash(x, z, 41) * 6.28, fr: !(M.S.mods[i] && M.S.mods[i].vz > M.S.t) } : null; const l = M.S.pl[i], p = l && PECAS[l.k]; if (!p || !p.arv) return null; const c = (M.S.t - l.t) / p.dur; return c < .5 ? null : { k: p.arv, q: NAT[p.arv], e: .55 + Math.min(1, c) * .45, a: hash(i, 1, 2) * 6.28, pl: 1, fr: c >= 1 && !(l.vz > M.S.t) }; }

// o lago cresceu: só fica grande se não houver nada construído onde a água entraria
export function preparaLago(S) { if (S.lg == null) { S.lg = 1; const no = i => { const x = i % W + .5, z = (i / W | 0) + .5; return Math.hypot((x - 77) / 13.5, (z - 71) / 10) < 1; }; for (const T of ['piso', 'obj', 'pl']) for (const i in S[T]) if (no(+i)) S.lg = 0; for (const e in S.par) if (no(e >> 1)) S.lg = 0; } const g = S.lg ? 12 : 7; if (LAGO.rx === g && nat.pronta && MALHA.k === MALHA.vila + MALHA.fora.join()) return false; if (S.lg) Object.assign(LAGO, { x: 77, z: 71, rx: 12, rz: 8.5 }); else Object.assign(LAGO, { x: 76, z: 72, rx: 7, rz: 5 }); geraIlha(); return true; }

/* ---- blocos: S.blo[coluna] = lista de [nível, tipo, giro]. Cada nível tem meio metro e o nível 0 fica no chão plano ---- */
export const yN = n => CHAO + n * .5, coluna = i => (M.S && M.S.blo && M.S.blo[i]) || VAZIO; const VAZIO = [];
const sobeT = (r, x, z) => { const fx = x - Math.floor(x), fz = z - Math.floor(z); return r === 1 ? fx : r === 2 ? fz : r === 3 ? 1 - fx : 1 - fz; };
/* paredes finas: o bloco vira uma parede de 30 cm no meio da casa e se liga aos vizinhos. forma = 4 bits de braços (leste, norte, oeste, sul) + 4 de cantos cheios */
export const FINO = { bTijolo: 1, meioT: 1, bReboco: 1, bBarro: 1, bPedra: 1, bMadeira: 1, bTora: 1, bVidro: 1 }, plan = { m: null }, V4 = [[1, 0], [0, -1], [-1, 0], [0, 1]];
const colX = i => plan.m && plan.m[i] ? [...coluna(i), ...plan.m[i]] : coluna(i), liga = (i, n, u) => colX(i).some(q => { const p = PECAS[q[1]]; return !p.telha && !p.ponte && q[0] < n + u && q[0] + p.u > n; });
export function formaB(i, b, so) {
  const n = b[0], u = PECAS[b[1]].u, S = M.S; let m = 0; for (let k = 0; k < 4; k++) if (liga(i + V4[k][1] * W + V4[k][0], n, u)) m |= 1 << k; if (so) return m;
  if (!m) for (const q of colX(i)) if (FINO[q[1]] && (q[0] + PECAS[q[1]].u === n || q[0] === n + u)) m |= formaB(i, q, 1); if (!m) m = b[2] & 1 ? 10 : 5; for (let k = 0; k < 4; k++) if (m === 1 << k) { m |= 1 << (k ^ 2); break; }
  for (let k = 0; k < 4; k++) { const a = V4[k], c = V4[(k + 1) & 3], dx = a[0] + c[0], dz = a[1] + c[1]; if (m >> k & 1 && m >> ((k + 1) & 3) & 1 && liga(i + dz * W + dx, n, u)) m |= 16 << k; if (n < 5 && n > -2 && S) { const x = i % W, z = i / W | 0, X = dx > 0 ? x + 1 : x, Z = dz > 0 ? z + 1 : z, e1 = S.par[((Z * W) + (dx > 0 ? X : X - 1)) * 2], e2 = S.par[(((dz > 0 ? Z : Z - 1) * W) + X) * 2 + 1]; if ((e1 && PECAS[e1.k].par) || (e2 && PECAS[e2.k].par)) m |= (16 << k) | (1 << k) | (1 << ((k + 1) & 3)); } } return m;
}
const RETS = []; export function rets(m) { if (RETS[m]) return RETS[m]; const l = [[.35, .35, .65, .65]]; if (m & 1) l.push([.65, .35, 1, .65]); if (m & 2) l.push([.35, 0, .65, .35]); if (m & 4) l.push([0, .35, .35, .65]); if (m & 8) l.push([.35, .65, .65, 1]); if (m & 16) l.push([.65, 0, 1, .35]); if (m & 32) l.push([0, 0, .35, .35]); if (m & 64) l.push([0, .65, .35, 1]); if (m & 128) l.push([.65, .65, 1, 1]); return RETS[m] = l; }
export const naForma = (i, q, x, z, r = 0) => !FINO[q[1]] || rets(formaB(i, q)).some(([a, b, c, d]) => { const fx = x - i % W, fz = z - (i / W | 0), px = clamp(fx, a, c), pz = clamp(fz, b, d); return r ? Math.hypot(px - fx, pz - fz) < r : px === fx && pz === fz; });
export function topoB(b, x, z) { const y = yN(b[0]); return b[1] === 'escada' ? y + (sobeT(b[2], x, z) > .5 ? 1 : .5) : b[1] === 'telha' ? y + .1 + .5 * sobeT(b[2], x, z) : y + PECAS[b[1]].u * .5; }
export const nivelTopo = i => { let m = Math.ceil((alt(i % W + .5, (i / W | 0) + .5) - CHAO) / .5 - .3); for (const b of coluna(i)) m = Math.max(m, b[0] + PECAS[b[1]].u); return m; };
export const blocoEm = (i, n) => coluna(i).find(b => n >= b[0] && n < b[0] + PECAS[b[1]].u);
export function apoio(x, z, h, r = .2) { let m = LOJ.topo ? LOJ.topo(x, z, h) : -99; for (const [a, b] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) { const X = x + a, Z = z + b; for (const q of coluna((Z | 0) * W + (X | 0))) { const t = topoB(q, X, Z); if (t <= h + .56 && t > m && naForma((Z | 0) * W + (X | 0), q, X, Z)) m = t; } } return m; }
export function tetoB(x, z, h) { let m = LOJ.teto ? LOJ.teto(x, z, h) : 99; for (const q of coluna((z | 0) * W + (x | 0))) { const y = yN(q[0]); if (y > h + .9 && y < m && naForma((z | 0) * W + (x | 0), q, x, z, .1)) m = y; } return m; }
function bateB(x, z, r, h, alto) { for (let Z = Math.floor(z - r); Z <= Math.floor(z + r); Z++) for (let X = Math.floor(x - r); X <= Math.floor(x + r); X++) for (const q of coluna(Z * W + X)) { const y = yN(q[0]); if (y >= h + alto) continue; const px = clamp(x, X + .001, X + .999), pz = clamp(z, Z + .001, Z + .999); if (topoB(q, px, pz) <= h + .56) continue; if (FINO[q[1]]) { if (naForma(Z * W + X, q, x, z, r)) return true; } else if (PECAS[q[1]].fino) { if (Math.hypot(X + .5 - x, Z + .5 - z) < .2 + r) return true; } else return true; } return false; }
const murado = i => { const c = coluna(i); return c.length > 1 && c.some(b => b[0] < 2 && b[0] + PECAS[b[1]].u > 0 && !PECAS[b[1]].fino) && c.some(b => b[0] < 4 && b[0] + PECAS[b[1]].u > 2 && !PECAS[b[1]].fino); };
// raio do olhar contra blocos e chão: devolve o bloco tocado e a célula vizinha livre
/* pontes de concreto (estrada.js enche PONTE.l; ponte.js desenha). tabu = altura do tabuleiro neste ponto, ou null */
export const PONTE = { l: [], n: 0 }; const naPonte = (p, x, z) => { const a = x - p.x, b = z - p.z; return [a * p.s + b * p.c, a * p.c - b * p.s]; };
export const alturaPonte = (p, q) => { const t = q / p.L; return mix(p.h1, p.h2, t) + p.cam * (1 - Math.cos(t * 6.2832)) / 2; };
export function tabu(x, z) { let m = null; for (const p of PONTE.l) { const [q, l] = naPonte(p, x, z); if (q < -.05 || q > p.L + .05 || Math.abs(l) > p.w / 2 + .2) continue; const h = alturaPonte(p, clamp(q, 0, p.L)); if (m == null || h > m) m = h; } return m; }
function batePonte(x, z, r, pe) { for (const p of PONTE.l) { const [q, l] = naPonte(p, x, z); if (q < -r || q > p.L + r || Math.abs(l) > p.w / 2 + r + 1) continue; const h = alturaPonte(p, clamp(q, 0, p.L)), a = Math.abs(l); if (pe > h - .9 && pe < h + .8) { if (q > .2 && q < p.L - .2 && a > p.w / 2 - .3 - r && a < p.w / 2 + .15 + r) return true; } else if (pe <= h - .9) for (const k of p.pil) if (Math.abs(q - k) < r + .5 && Math.abs(a - p.w * .28) < r + .5) return true; } return false; }
export function raioB(ox, oy, oz, dx, dy, dz, max) { let ux = -1, un = 0, i0 = -1; for (let t = .1; t < max; t += .04) { const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t; if (x < 2 || z < 2 || x > W - 2 || z > W - 2) return null; const i = (z | 0) * W + (x | 0), n = Math.floor((y - CHAO) / .5 + 1e-6), b = blocoEm(i, n); if (b) { if (!naForma(i, b, x, z, .03)) continue; if (ux < 0 || (ux === i && un === n)) { const l = Math.abs(dx) > Math.abs(dz); ux = i - (l ? Math.sign(dx) : Math.sign(dz) * W); un = n; } return { i, b, p: [ux, un], x, y, z }; } if (PONTE.l.length) { const q = tabu(x, z); if (q != null && y <= q && y > q - .5) return { i, chao: 1, ponte: 1, p: [i, n], x, y, z }; } if (y <= alt(x, z)) return { i, chao: 1, p: [i, Math.max(n, Math.ceil((alt((i % W) + .5, (i / W | 0) + .5) - CHAO) / .5 - .3))], x, y, z }; ux = i; un = n; } return null; }

/* ---- bordas: e = bloco*2 + (0 lado norte, 1 lado oeste) ---- */
// altura do pé da parede: em cima do piso ou acompanhando o chão
export const yPar = (x, z, o) => { const S = M.S, i = z * W + x, j = o ? i - 1 : i - W; if (S.piso[i] || S.piso[j]) return CHAO + .1; return Math.min(alt(x, z), o ? alt(x, z + 1) : alt(x + 1, z)) + .02; };
export const borda = (x, z, o) => (z * W + x) * 2 + o;
export function refaz() { occ.fill(0); tap.fill(0); const S = M.S; for (const i in S.obj) marca(+i, S.obj[i], +i + 1); refazCasas(); }
// relógio: o sol fica 680 segundos e a noite 280. S.t0 acerta as ilhas do tempo em que o dia tinha 600
const mod = (a, b) => ((a % b) + b) % b;
export function acertaRelogio(S) { if (S.t0 != null) return; const h = mod(S.t / 25 + 8, 24), n = Math.floor((S.t + 200) / 600), p = h >= 5.6 && h < 18.4 ? (h - 5.6) / 12.8 * CLARO : CLARO + mod(h - 18.4, 24) / 11.2 * (DIA - CLARO); S.t0 = +(S.t - p - (n - Math.floor((p + 140) / DIA)) * DIA).toFixed(2); }
export function horaDe(S) { if (S.t0 == null) acertaRelogio(S); const p = mod(S.t - S.t0, DIA); return (p < CLARO ? 5.6 + p / CLARO * 12.8 : 18.4 + (p - CLARO) / (DIA - CLARO) * 11.2) % 24; }
export const diaDe = S => { if (S.t0 == null) acertaRelogio(S); return Math.floor((S.t - S.t0 + 140) / DIA) + 1; };
export const ateManha = S => mod(37 - mod(S.t - S.t0, DIA), DIA); // segundos até 6h20
// lado (0 a 3) de um móvel girado em qualquer ângulo, e o meio dele
export const lado = o => Math.round(o.r || 0) & 3;
export const meioO = (i, o) => { const [w, h] = dim(o); return [i % W + w / 2 + (o.d ? o.d[0] : 0), (i / W | 0) + h / 2 + (o.d ? o.d[1] : 0)]; };
export function dim(o) { const p = PECAS[o.k], w = p.w || 1, h = p.h || 1; return Math.round(o.r || 0) & 1 ? [h, w] : [w, h]; }
export function marca(i, o, v) { const p = PECAS[o.k], [w, h] = dim(o), a = p.plano || !p.s ? tap : occ; for (let b = 0; b < h; b++) for (let c = 0; c < w; c++) a[i + b * W + c] = v; }
export function objEm(i) { const S = M.S, v = occ[i] || tap[i]; return v ? [v - 1, S.obj[v - 1]] : null; }
const VIZ = i => [[i * 2, i - W], [i * 2 + 1, i - 1], [(i + W) * 2, i + W], [(i + 1) * 2 + 1, i + 1]];
export function refazCasas() { // acha cômodos cercados de paredes: esses ganham telhado
  const S = M.S; comodo.fill(0); casas = []; const visto = new Uint8Array(N); let id = 0; const fecha = e => S.par[e] && PECAS[S.par[e].k].par;
  for (const s in S.piso) { const s0 = +s; if (visto[s0] || murado(s0)) continue; const fila = [s0], cel = []; visto[s0] = 1; let ok = true, porta = 0, alv = 0, tot = 0, bl = 0, va = 0, cob = 0; while (fila.length) { const i = fila.pop(); cel.push(i); if (coluna(i).some(b => b[0] > 3)) cob++; for (const [e, j] of VIZ(i)) { if (fecha(e)) { const p = PECAS[S.par[e].k]; tot++; if (p.alv) alv++; if (p.abre) porta = 1; if (p.passa) va = 1; continue; } if (murado(j)) { tot++; alv++; bl = 1; continue; } if (!S.piso[j]) { ok = false; continue; } if (!visto[j]) { visto[j] = 1; fila.push(j); } } }
    if (ok) { id++; cel.forEach(i => comodo[i] = id); casas.push({ id, cel, porta, va, bl: bl || cob > cel.length * .6 ? 1 : 0, alv: alv > tot / 2 }); } }
  return casas;
}
export const LOJ = { f: null, topo: null, teto: null, veta: () => false }; // o comércio (loja.js)
export const CARB = { f: null }; // colisão com veículos (carros.js)
/* quem: 0 jogador, 1 bicho, 2 jangada, 3 montado, 4 veículo */
export function bate(x, z, r, quem, h) { // h: altura dos pés, para passar por cima do que é baixo
  const nd = quem === 5; if (nd) quem = 1; if (x < 1.5 || z < 1.5 || x > W - 1.5 || z > W - 1.5) return true; let hc = alt(x, z); const pq = naPisc(x, z); if (pq) { if (quem || h == null) return pq === 2 || quem === 2; if (pq === 1 && h < CHAO - .5) return true; hc = pq === 1 ? CHAO + .12 : FUP; } else if (hc < 0 && enxuto(x, z)) { if (quem === 2) return true; if (quem === 1 || quem === 4) hc = 0; } if (quem === 2) return hc > -.28 || batePonte(x, z, r, -.5); if (hc < CHAO && ponteEm(x, z)) hc = CHAO; if (quem !== 1 && PONTE.l.length) { const q = tabu(x, z); if (q != null && (h == null || h > q - 1)) hc = Math.max(hc, q); if (batePonte(x, z, r, h ?? hc)) return true; } if ((quem === 1 ? !nd && hc < -.02 : quem === 3 ? 0 : quem === 4 ? hc < -.55 : 0) || (hc > 7.2 && noMonte(x, z) && !(h > hc + 1))) return true; const pe = h == null ? hc : h, voo = pe > hc + 4.5; if (tocas.length && !voo && bateToca(x, z, r)) return true; if (quem !== 4 && !voo && CARB.f && CARB.f(x, z, r)) return true; if (LOJ.f && LOJ.f(x, z, r, pe, quem)) return true; if (bateB(x, z, r, pe, quem === 1 ? .9 : 1.62)) return true; const alto = pe - hc; const S = M.S, cx = x | 0, cz = z | 0;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const X = cx + a, Z = cz + b, i = Z * W + X; if (occ[i] && alto < 1.4) { const px = clamp(x, X, X + 1), pz = clamp(z, Z, Z + 1); if (Math.hypot(px - x, pz - z) < r - .04) return true; }
    const n = !voo && natEm(i); if (n && NAT[n.k].s && !(quem === 4 && NAT[n.k].peq) && Math.hypot(X + .5 - x, Z + .5 - z) < NAT[n.k].s + r) return true; const pl = !voo && S.pl[i]; if (pl && PECAS[pl.k].arv && Math.hypot(X + .5 - x, Z + .5 - z) < .25 + r) return true;
    for (let o = 0; o < 2; o++) { const w = S.par[i * 2 + o]; if (!w || PECAS[w.k].passa || (PECAS[w.k].abre && quem !== 1) || alto > (PECAS[w.k].par ? 2.2 : .95)) continue; const px = o ? X : clamp(x, X, X + 1), pz = o ? clamp(z, Z, Z + 1) : Z; if (Math.hypot(px - x, pz - z) < r + .05) return true; }
  } return false;
}
export function podePor(k, x, z, r, n) { // devolve '' se pode ou o motivo
  const p = PECAS[k], S = M.S, i = z * W + x; if (x < 2 || z < 2 || x > W - 4 || z > W - 4) return 'Longe demais'; if (LOJ.veta(i)) return 'Aqui é o comércio';
  if (p.t === 'jangada') return alt(x + .5, z + .5) < -.35 && !enxuto(x + .5, z + .5) ? '' : 'Precisa ser na água';
  if (p.t === 'bloco') { const y = yN(n), a = alt(x + .5, z + .5); if (n > 23) return 'Alto demais'; if (n < -12 || y + p.u * .5 < a + .06) return 'Dentro da terra'; if (dura(i) && y < a + 5) return 'Tire a árvore ou pedra antes'; if (S.pl[i] && y < a + 1.5) return 'Tem planta aqui'; if (occ[i] && y < a + 1.9) return 'Tem algo aqui'; for (let q = 0; q < p.u; q++) if (blocoEm(i, n + q)) return 'Já tem bloco aqui'; if (p.ponte && a > .95) return 'Ponte vai em cima da água'; if (y > a + .55 && !p.telha && !p.ponte) { let ok = S.piso[i] && n < 2; if (blocoEm(i, n - 1) || blocoEm(i, n + p.u)) ok = 1; for (const j of [i - 1, i + 1, i - W, i + W]) if (coluna(j).some(b => b[0] <= n + p.u && b[0] + PECAS[b[1]].u >= n)) ok = 1; for (const [e] of VIZ(i)) if (S.par[e] && PECAS[S.par[e].k].par && n <= 5) ok = 1; if (!ok) return 'Precisa encostar em outra peça'; } return ''; }
  const cheio = j => coluna(j).some(b => b[0] < 3 && b[0] + PECAS[b[1]].u > 0);
  const chao = (X, Z) => p.livre || p.t === 'obj' ? alt(X + .5, Z + .5) > .2 && alt(X + .5, Z + .5) < 11 : plano(X, Z);
  if (p.t === 'borda') { if (S.par[i * 2 + r % 2] && S.par[i * 2 + r % 2].k === k) return 'Já tem'; const j = r % 2 ? i - 1 : i - W; if (p.par) { const X = r % 2 ? x : x + .5, Z = r % 2 ? z + .5 : z, a = alt(X, Z); return S.piso[i] || S.piso[j] || (a > .15 && a < 11) ? (dura(i) && dura(j) ? 'Tire a árvore ou pedra antes' : '') : a < 1 ? 'Aqui é água' : 'Alto demais'; } return chao(x, z) || (r % 2 ? chao(x - 1, z) : chao(x, z - 1)) ? '' : 'Terreno inclinado'; }
  if (p.t === 'piso') { if (S.piso[i] && S.piso[i].k === k) return 'Já tem'; if (occ[i] && !S.piso[i]) return 'Tem algo aqui'; if (S.pl[i]) return 'Tem planta aqui'; const hp = alt(x + .5, z + .5); return (chao(x, z) || (hp > .3 && hp < 5)) && !dura(i) ? '' : dura(i) ? 'Tire a árvore ou pedra antes' : 'Terreno inclinado'; }
  if (p.t === 'planta') { if ((S.piso[i] && S.piso[i].k !== 'canteiro') || occ[i] || tap[i] || S.pl[i] || cheio(i)) return 'Já tem algo aqui'; if (dura(i)) return 'Tire a árvore ou pedra antes'; return alt(x + .5, z + .5) > .75 && alt(x + .5, z + .5) < verdeAte(x, z) ? '' : 'Aqui a terra não presta'; }
  if (k === 'caixaA') { const P = objEm(i); if (P && P[1] && P[1].k === 'peCaixa') return P[1].cx ? 'Já tem caixa aqui' : ''; }
  const [w, h] = dim({ k, r }); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const X = x + a, Z = z + b, j = Z * W + X; if (!chao(X, Z)) return 'Terreno inclinado'; if (S.pl[j]) return 'Tem planta aqui'; if (cheio(j)) return 'Tem bloco aqui'; if (dura(j)) return 'Tire a árvore ou pedra antes'; if (p.plano || !p.s ? tap[j] : occ[j]) return 'Já tem algo aqui'; if (a && S.par[j * 2 + 1]) return 'Tem parede no meio'; if (b && S.par[j * 2]) return 'Tem parede no meio'; if (p.pisc && S.piso[j]) return 'Tire o piso antes'; if (p.pisc && viaC[j]) return 'Aqui é a estrada'; if (p.casa && S.piso[j]) return 'Isso fica fora de casa'; } return '';
}
const dura = i => { const n = natEm(i); return n && NAT[n.k].s; };
export const ponteEm = (x, z) => coluna((z | 0) * W + (x | 0)).some(b => b[1] === 'ponte'); // piscina: 1 na borda de pedra, 2 dentro da água (AGP é o nível da água e FUP o fundo)
export const AGP = CHAO - .16, FUP = CHAO - 2.25; export function naPisc(x, z) { const i = (z | 0) * W + (x | 0), v = tap[i]; if (!v) return 0; const o = M.S && M.S.obj[v - 1]; if (!o || !PECAS[o.k].pisc) return 0; const [w, h] = dim(o), X = x - (v - 1) % W, Z = z - ((v - 1) / W | 0); const B = PECAS[o.k].bd || 1; return X < B || Z < B || X > w - B || Z > h - B ? 1 : 2; }
export const alturaPe = (x, z, h) => { const S = M.S; { const p = naPisc(x, z); if (p) return p === 1 ? CHAO + .12 : FUP; } if (PONTE.l.length) { const q = tabu(x, z); if (q != null && (h == null || h > q - .75)) return Math.max(q, alt(x, z)); } if (S && S.blo[(z | 0) * W + (x | 0)] && ponteEm(x, z)) return Math.max(CHAO, alt(x, z)); return S && S.piso[(z | 0) * W + (x | 0)] ? CHAO + .12 : alt(x, z); };
/* espalha a partir de uma casa sem atravessar parede nem bloco: serve para levantar do lado da cama, dentro do quarto. porta = 1 deixa passar por porta */
export function semParede(i0, porta, f, max = 90, livre = null) { const S = M.S, pai = new Map([[i0, -1]]), l = [i0], muro = i => coluna(i).some(b => b[0] >= 0 && b[0] < 3), pas = e => !S.par[e] || PECAS[S.par[e].k].passa || (porta && PECAS[S.par[e].k].abre); for (let q = 0; q < l.length && q < max; q++) { const i = l[q]; if (f(i)) { const c = []; for (let j = i; j >= 0; j = pai.get(j)) c.unshift([j % W + .5, (j / W | 0) + .5]); return c; } for (const [j, e] of [[i - W, i * 2], [i + W, (i + W) * 2], [i - 1, i * 2 + 1], [i + 1, (i + 1) * 2 + 1]]) if (!pai.has(j) && pas(e) && !muro(j) && (!livre || livre(j))) { pai.set(j, i); l.push(j); } } return null; }
// onde o corpo fica deitado: l = 1 é o outro lado da cama de casal
export function leito(i, l) { const o = M.S.obj[i], [X, Z] = meioO(i, o), r = -(o.r || 0) * Math.PI / 2, s = o.k === 'camaC' || o.k === 'sofa' || o.k === 'rede' ? (l ? .5 : -.5) : 0; return [X + Math.cos(r) * s, Z - Math.sin(r) * s]; }
export const ehCama = k => k === 'cama' || k === 'camaC';
export const EDR = {}; // camas com o edredom por cima: EDR[cama] = até quando
export function aoLado(i) { const c = semParede(i, 0, j => !occ[j] && !bate(j % W + .5, (j / W | 0) + .5, .27, 0)); return c && c[c.length - 1]; }
export function achaChao(x, z, R) { for (let r = 0; r <= R; r += .5) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!bate(X, Z, .3, 0) && alt(X, Z) > .1) return [X, Z]; } return null; }
