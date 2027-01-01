/* Estradas que já vêm em cada mundo e a cidade: rotatórias, quadras, lotes, calçadas, postes e bairros.
   As estradas viram M.S.vias['m' + número], então dá para tirar e emendar como qualquer outra. O terreno delas já nasce alisado (assenta).
   Em ilha antiga, o trecho que passaria em cima de alguma construção fica de fora: M.S.cid = { v, x: [números de fora] }.
   VIASM foi calculado uma vez, com o relevo; se mudar o relevo, refaça as alturas das pontes. */
import { W, W1, CHAO, CIDADE, VILA } from './config.js';
import { M, MALHA, G1, nat, rel, alt, clamp, dim, naCidade } from './mundo.js';
import { nivela, terraPonte, cada, dist, medeVia, ponto } from './estrada.js';
export const VIASM = [
  [3, 6, 271.78, 207.78, 271.78, 192.22, 1.5708], [3, 6, 271.78, 192.22, 256.22, 192.22, 1.5708], [3, 6, 256.22, 192.22, 256.22, 207.78, 1.5708], [3, 6, 256.22, 207.78, 271.78, 207.78, 1.5708], [3, 6, 157.78, 399.78, 157.78, 384.22, 1.5708],
  [3, 6, 157.78, 384.22, 142.22, 384.22, 1.5708], [3, 6, 142.22, 384.22, 142.22, 399.78, 1.5708], [3, 6, 142.22, 399.78, 157.78, 399.78, 1.5708], [3, 6, 79, 93, 92, 82, 0], [3, 6, 92, 82, 103, 72.47, 0],
  [3, 6, 103, 72.47, 112.24, 68.25, -0.5722], [3, 6, 112.24, 68.25, 123.24, 66.68, 0], [3, 6, 123.24, 66.68, 132.47, 67.79, -0.5224], [3, 6, 132.47, 67.79, 155.05, 76.82, 0], [3, 6, 155.05, 76.82, 160.37, 80.12, -0.3494],
  [3, 6, 160.37, 80.12, 193.97, 110.18, 0], [3, 6, 193.97, 110.18, 197.4, 114.34, -0.3005], [3, 6, 197.4, 114.34, 208.76, 133.26, 0], [3, 6, 208.76, 133.26, 224.19, 142, 1.0304], [3, 6, 224.19, 142, 238.19, 142, 0],
  [4, 6, 238.19, 142, 253.19, 142, 0, 1.14, 2.98], [3, 6, 253.19, 142, 256.17, 142, 0], [3, 6, 256.17, 142, 268.16, 157.36, -1.8158], [3, 6, 268.16, 157.36, 264.54, 171.85, 0], [3, 6, 264.54, 171.85, 264, 176.22, 0.245],
  [3, 6, 264, 176.22, 264, 189, 0], [3, 8, 275, 200, 296, 200, 0], [4, 8, 296, 200, 348, 200, 0, 1.17, 1], [3, 8, 348, 200, 370, 200, 0], [3, 8, 370, 200, 406, 200, 0],
  [3, 8, 434, 200, 470, 200, 0], [3, 6, 253, 200, 232, 200, 0], [3, 6, 232, 200, 217, 200, 0], [4, 6, 217, 200, 202, 200, 0, 1.02, 1.23], [3, 6, 202, 200, 196.78, 200, 0],
  [3, 6, 196.78, 200, 195.22, 200.07, 0.0867], [3, 6, 195.22, 200.07, 154.73, 203.59, 0], [3, 6, 154.73, 203.59, 146.09, 206.69, 0.5155], [3, 6, 146.09, 206.69, 126.34, 220.27, 0], [3, 6, 126.34, 220.27, 118.56, 236.1, 1.024],
  [3, 6, 118.56, 236.1, 119.44, 251.88, 0], [3, 6, 119.44, 251.88, 128.94, 266.77, 1.0253], [3, 6, 128.94, 266.77, 140.47, 272.92, 0], [3, 6, 140.47, 272.92, 150, 288.8, -1.0808], [3, 6, 150, 288.8, 150, 295.8, 0],
  [4, 6, 150, 295.8, 150, 348.8, 0, 1.2, 3.09], [3, 6, 150, 348.8, 150, 381, 0], [3, 6, 161, 392, 252, 392, 0], [4, 6, 252, 392, 276, 392, 0, 1.46, 1.84], [3, 6, 276, 392, 295.42, 392, 0],
  [3, 6, 295.42, 392, 304.2, 390.18, 0.4101], [3, 6, 304.2, 390.18, 345.44, 372.24, 0], [3, 6, 345.44, 372.24, 346.57, 371.79, -0.0554], [3, 6, 346.57, 371.79, 394.06, 354.2, 0], [3, 6, 394.06, 354.2, 403.86, 346.98, 0.5604],
  [3, 6, 403.86, 346.98, 415.44, 331.93, 0], [3, 6, 415.44, 331.93, 420, 318.52, 0.6557], [3, 6, 420, 318.52, 420, 290, 0], [2, 5, 139, 392, 109.47, 384.38, 0], [2, 5, 109.47, 384.38, 106.62, 383.35, -0.1898],
  [2, 5, 106.62, 383.35, 80.19, 370.83, 0], [2, 5, 80.19, 370.83, 62.03, 373.97, 1.2278], [2, 5, 62.03, 373.97, 48.69, 387.31, 0], [2, 5, 48.69, 387.31, 44, 398.63, 0.7854], [2, 5, 44, 398.63, 44, 430, 0],
  [2, 5, 150, 403, 150, 434.56, 0], [2, 5, 150, 434.56, 153.32, 444.31, 0.6557], [2, 5, 153.32, 444.31, 166.09, 460.92, 0], [2, 5, 166.09, 460.92, 176.34, 466.98, 0.7625], [2, 5, 176.34, 466.98, 196, 470, 0],
  [2, 5, 340, 374.6, 334.8, 393.01, 0], [2, 5, 334.8, 393.01, 347.18, 414.09, 1.6124], [2, 5, 347.18, 414.09, 371.4, 419.86, 0], [2, 5, 371.4, 419.86, 372.61, 420.1, 0.0686], [2, 5, 372.61, 420.1, 416.89, 427.48, 0],
  [2, 5, 416.89, 427.48, 422.75, 429.55, -0.3472], [2, 5, 422.75, 429.55, 449.5, 444.59, 0], [2, 5, 449.5, 444.59, 453.94, 448.12, -0.3165], [2, 5, 453.94, 448.12, 474, 470, 0], [2, 5, 196, 112, 196, 77.31, 0],
  [2, 5, 196, 77.31, 201.52, 65.22, -0.8567], [2, 5, 201.52, 65.22, 221.49, 47.91, 0], [2, 5, 221.49, 47.91, 231.97, 44, -0.7141], [2, 5, 231.97, 44, 262, 44, 0], [2, 5, 150, 204, 145.78, 193.45, 0],
  [2, 5, 145.78, 193.45, 131.85, 184.68, 1.2569], [2, 5, 131.85, 184.68, 115.9, 185.74, 0], [2, 5, 115.9, 185.74, 108.8, 188.24, 0.5442], [2, 5, 108.8, 188.24, 97.57, 196.1, 0], [2, 5, 97.57, 196.1, 91.62, 206.79, 0.9046],
  [2, 5, 91.62, 206.79, 90, 236, 0], [3, 6, 429.9, 209.9, 429.9, 190.1, 1.5708], [3, 6, 429.9, 190.1, 410.1, 190.1, 1.5708], [3, 6, 410.1, 190.1, 410.1, 209.9, 1.5708], [3, 6, 410.1, 209.9, 429.9, 209.9, 1.5708],
  [3, 6, 427.07, 127.07, 427.07, 112.93, 1.5708], [3, 6, 427.07, 112.93, 412.93, 112.93, 1.5708], [3, 6, 412.93, 112.93, 412.93, 127.07, 1.5708], [3, 6, 412.93, 127.07, 427.07, 127.07, 1.5708], [3, 6, 427.07, 287.07, 427.07, 272.93, 1.5708],
  [3, 6, 427.07, 272.93, 412.93, 272.93, 1.5708], [3, 6, 412.93, 272.93, 412.93, 287.07, 1.5708], [3, 6, 412.93, 287.07, 427.07, 287.07, 1.5708], [3, 6, 420, 110, 420, 88, 0], [2, 5, 420, 88, 420, 76, 0],
  [4, 6, 420, 76, 420, 55.93, 0, 1, 1.1], [2, 5, 420, 55.93, 426.8, 43.92, -1.0304], [2, 5, 426.8, 43.92, 433.65, 39.81, 0], [2, 5, 433.65, 39.81, 446.72, 39.1, -0.9728], [2, 5, 446.72, 39.1, 466, 48, 0],
  [3, 8, 420, 130, 420, 186, 0], [3, 8, 420, 214, 420, 270, 0], [3, 6, 370, 271, 370, 129, 0], [3, 6, 370, 129, 379, 120, -1.5708], [3, 6, 379, 120, 410, 120, 0],
  [3, 6, 370, 271, 370, 275.68, 0], [3, 6, 370, 275.68, 374.32, 280, 1.5708], [3, 6, 374.32, 280, 410, 280, 0], [3, 6, 370, 160, 420, 160, 0], [3, 6, 370, 240, 420, 240, 0],
  [3, 6, 470, 271, 470, 129, 0], [3, 6, 470, 129, 461, 120, 1.5708], [3, 6, 461, 120, 430, 120, 0], [3, 6, 470, 271, 470, 275.68, 0], [3, 6, 470, 275.68, 465.68, 280, -1.5708],
  [3, 6, 465.68, 280, 430, 280, 0], [3, 6, 470, 160, 420, 160, 0], [3, 6, 470, 240, 420, 240, 0], [3, 6, 470, 200, 480.49, 210.49, 0], [3, 6, 480.49, 210.49, 484, 218.97, -0.7854],
  [3, 6, 484, 218.97, 484, 257.88, 0], [3, 6, 484, 257.88, 481.47, 265.25, -0.661], [3, 6, 481.47, 265.25, 470, 280, 0],
  [3, 8, 420, 310, 356, 310, 0], [3, 5, 413.5, 308, 413.5, 292, 0]
];
export const NVILA = VIASM.length - 2; // a partir daqui são as ruas da vila
export const ROTATORIAS = [[264, 200, 11], [150, 392, 11], [420, 200, 14], [420, 120, 10], [420, 280, 10]];
const perto = (x, z, m) => VIASM.some((v, n) => { if (MALHA.fora.includes(n)) return false; const g = v[1] / 2 + m + 60; return Math.abs(v[2] - x) < g + 30 && Math.abs(v[3] - z) < g + 30 && dist(x, z, v)[0] < v[1] / 2 + m; });
MALHA.perto = perto;
MALHA.assenta = (r, nt) => { if (MALHA.vila) { const q = VILA; for (let z = q.z0 - 9; z <= q.z1 + 9; z++) for (let x = q.x0 - 9; x <= q.x1 + 9; x++) { const d = Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.z0 - z, 0, z - q.z1)), j = z * G1 + x; if (d < 9 && r[j] > .1) { const f = 1 - d / 9, s = f * f * (3 - 2 * f); r[j] += (CHAO - r[j]) * s; } if (d < 1.5) nt[z * W + x] = null; } } // alisa o terreno das estradas, faz as cabeceiras das pontes e tira o mato do caminho
  const V = VIASM.filter((v, n) => !MALHA.fora.includes(n)), sim = () => true; for (const v of V) if (v[0] !== 4) { const h = nivela(v, sim); for (const j in h) r[j] = h[j]; } for (const v of V) if (v[0] === 4) { const h = terraPonte(v, 1); for (const j in h) r[j] = h[j]; }
  for (const v of V) cada(v, v[1] / 2 + 1.6, (x, z, i) => { if (nt[i] && dist(x + .5, z + .5, v)[0] < v[1] / 2 + 1.5) nt[i] = null; }); for (const [cx, cz, R] of ROTATORIAS) if (V.some(v => v[6] && dist(cx + R, cz, v)[0] < 3)) for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) if (Math.hypot(x + .5 - cx, z + .5 - cz) < R) nt[z * W + x] = null; for (const [x, z, k] of ARVORES) nt[z * W + x] = { k };
};
/* quais trechos passariam em cima do que já foi feito nesta ilha */
export function foraDe(S, so) {
  const c = new Set(), v = i => c.add(+i); for (const T of ['piso', 'pl', 'blo', 'sol']) for (const i in S[T]) v(i); for (const i in S.obj) { const [w, h] = dim(S.obj[i]); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) v(+i + b * W + a); } for (const e in S.par) v(e >> 1); for (const j in S.tr) v((j / G1 | 0) * W + Math.min(W - 1, j % G1)); if (S.loj && S.loj[0]) { const l = S.loj[0]; for (let b = -2; b < 16; b++) for (let a = -2; a < 16; a++) v((l[1] + b) * W + l[0] + a); } for (const k in S.car) v((S.car[k].z | 0) * W + (S.car[k].x | 0));
  const L = [...c], out = []; if (so) return L; if (L.length) VIASM.forEach((q, n) => { const m = q[1] / 2 + 5, g = 90; if (L.some(i => { const x = i % W + .5, z = (i / W | 0) + .5; return Math.abs(x - q[2]) < g && Math.abs(z - q[3]) < g && dist(x, z, q)[0] < m; })) out.push(n); }); return out;
}
/* ---- quadras e lotes. r: para onde a frente olha (0 sul, 1 oeste, 2 norte, 3 leste) ---- */
const espX = x => 2 * 420 - x, espZ = z => 2 * 200 - z; export const LOTES = [];
for (const mx of [0, 1]) for (const mz of [0, 1]) { const l = (x, z, w, h, frente, g) => { const X = mx ? espX(x + w) : x, Z = mz ? espZ(z + h) : z, f = mz ? 2 - frente : frente; LOTES.push({ x: X, z: Z, w, h, r: f, g: g || 0, q: mx + mz * 2 }); };
  l(375, 125, 13, 15, 2); l(388, 125, 13, 15, 2); for (const x of [375, 388, 401]) l(x, 140, 13, 15, 0); // quadra de cima: frente para as duas ruas
  for (const x of [375, 388, 401]) l(x, 165, 13, 15, 2); l(375, 180, 26, 14, 0, 1); } // quadra do centro: o lote grande fica na avenida
export const lotePerto = (x, z) => LOTES.find(l => x > l.x - 1 && x < l.x + l.w + 1 && z > l.z - 1 && z < l.z + l.h + 1);
export const loteLivre = l => { const S = M.S; for (let b = 0; b < l.h; b++) for (let a = 0; a < l.w; a++) { const i = (l.z + b) * W + l.x + a; if (S.piso[i] || S.blo[i] || S.obj[i] || S.pl[i] || S.par[i * 2] || S.par[i * 2 + 1]) return false; } const m = S.loj && S.loj[0]; return !(m && m[0] < l.x + l.w && m[0] + 14 > l.x && m[1] < l.z + l.h && m[1] + 14 > l.z); };
const QUADRAS = [[373, 123, 416, 157], [373, 163, 416, 196], [424, 123, 467, 157], [424, 163, 467, 196], [373, 204, 416, 237], [373, 243, 416, 277], [424, 204, 467, 237], [424, 243, 467, 277]], noAsfalto = (x, z, m = 0) => ROTATORIAS.some(r => Math.hypot(r[0] - x, r[1] - z) < r[2] + 3.4) || VIASM.some(v => v[2] > 350 && v[0] === 3 && Math.abs(v[2] - x) < 90 && Math.abs(v[3] - z) < 90 && dist(x, z, v)[0] < v[1] / 2 + m);
// calçadas: faixas [x0, z0, x1, z1] em volta das quadras, cortadas onde a rotatória entra
export const CALCADAS = [], POSTES = []; { const LG = 1.7; for (const [x0, z0, x1, z1] of QUADRAS) for (const [ax, az, bx, bz, nx, nz] of [[x0, z0, x1, z0, 0, 1], [x0, z1, x1, z1, 0, -1], [x0, z0, x0, z1, 1, 0], [x1, z0, x1, z1, -1, 0]]) { const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L; let ini = null; for (let s = 0; s <= L; s++) { const X = ax + dx * s, Z = az + dz * s, ok = s < L && !noAsfalto(X + nx * .1, Z + nz * .1, .1) && !noAsfalto(X + dx + nx * .1, Z + dz + nz * .1, .1); if (ok && ini == null) ini = s; if (!ok && ini != null) { const p = [ax + dx * ini, az + dz * ini], q = [X + nx * LG, Z + nz * LG]; CALCADAS.push([Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]); ini = null; } if (s % 17 === 8 && ok) POSTES.push([X + nx * .5, Z + nz * .5, Math.atan2(-nx, -nz)]); } } }
for (const [x0, x1] of [[357, 410.6]]) CALCADAS.push([x0, 304.3, x1, 306]); CALCADAS.push([357, 314, 416.5, 315.7]); for (const [x, s] of [[366, 1], [384, 0], [399, 1], [412, 0]]) POSTES.push([x, s ? 305.5 : 314.5, s ? 0 : Math.PI]);
const ARVORES = [[420, 200, 'samauma'], [416, 120, 'coqueiro'], [422, 117, 'coqueiro'], [421, 123, 'coqueiro'], [416, 280, 'coqueiro'], [422, 277, 'coqueiro'], [421, 283, 'coqueiro'], [264, 200, 'arvore2'], [150, 392, 'castanheira'], ...[[405, 128], [410, 133], [404, 184], [409, 187]].flatMap(([x, z]) => [[x, z], [espX(x), z], [x, espZ(z)], [espX(x), espZ(z)]]).map(([x, z], n) => [x, z, n % 3 ? 'arvore2' : 'coqueiro'])];
export const POSICAO = { x: 412, z: 208 }; // onde quem vai para a cidade aparece
/* nome do lugar, para avisar quem chega */
export const naVila = (x, z, m = 0) => x > VILA.x0 - m && x < VILA.x1 + m && z > VILA.z0 - m && z < VILA.z1 + m;
export function bairro(x, z) { if (naVila(x, z)) return VILA.n; if (naCidade(x, z, 6) > .4) { if (Math.hypot(x - 420, z - 200) < 34) return 'Centro'; return (z < 200 ? ['Bairro Ipê', 'Bairro Castanheira'] : ['Bairro Açaizal', 'Bairro Buriti'])[x < 420 ? 0 : 1]; } return ''; }
