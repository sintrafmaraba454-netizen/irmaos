/* Estradas, trilhas, terra capinada e terreno mexido.
   M.S.vias[id] = [tipo, largura, x1, z1, x2, z2]; M.S.sol[casa] = 1 terra limpa, 2 terra arada; M.S.tr[canto] = altura nova do terreno */
import { W, CHAO, NAT } from './config.js';
import { M, G1, rel, natEm, nat, viaC, occ, tap, coluna, clamp, mix, sm, alt, LOJ } from './mundo.js';
export const VIA = { trilha: 1, estrada: 2, asfalto: 3 }, NOMEVIA = ['', 'trilha', 'estrada', 'asfalto'];
// textura que pinta o chão: R distância até a beira da terra batida, G do asfalto, B terra arada, A distância até o meio da pista
export const tinta = new Uint8Array(W * W * 4);
function dist(x, z, v) { const dx = v[4] - v[2], dz = v[5] - v[3], q = dx * dx + dz * dz || 1, t = clamp(((x - v[2]) * dx + (z - v[3]) * dz) / q, 0, 1), px = x - v[2] - dx * t, pz = z - v[3] - dz * t; return [Math.hypot(px, pz), t, (px * dz - pz * dx) / Math.sqrt(q)]; }
const cada = (v, m, f) => { const x0 = Math.max(1, Math.floor(Math.min(v[2], v[4]) - m)), x1 = Math.min(W - 2, Math.ceil(Math.max(v[2], v[4]) + m)), z0 = Math.max(1, Math.floor(Math.min(v[3], v[5]) - m)), z1 = Math.min(W - 2, Math.ceil(Math.max(v[3], v[5]) + m)); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) f(x, z, z * W + x); };
const cod = s => clamp((s / 4 + .5) * 255, 0, 255) | 0;
export function pinta() {
  const S = M.S; viaC.fill(0); for (let i = 0; i < tinta.length; i += 4) { tinta[i] = tinta[i + 1] = tinta[i + 2] = 0; tinta[i + 3] = 255; } const me = {};
  for (const id in S.vias) { const v = S.vias[id]; cada(v, v[1] / 2 + 2.5, (x, z, i) => { const [d, , l] = dist(x + .5, z + .5, v), s = v[1] / 2 - d; if (s < -2) return; const c = i * 4 + (v[0] === 3 ? 1 : 0); tinta[c] = Math.max(tinta[c], cod(s)); const p = s + v[0] * 10; if (me[i] == null || p > me[i]) { me[i] = p; tinta[i * 4 + 3] = v[0] === 1 ? 255 : clamp(128 + l * 31, 0, 250); } if (s > -.25) viaC[i] = Math.max(viaC[i], v[0]); }); }
  for (const i in S.sol) { tinta[i * 4] = Math.max(tinta[i * 4], cod(.85)); if (S.sol[i] === 2) tinta[i * 4 + 2] = 255; }
}
const obraEm = i => { const S = M.S; return LOJ.veta(i) || S.piso[i] || S.pl[i] || occ[i] || tap[i] || S.par[i * 2] || S.par[i * 2 + 1] || coluna(i).some(b => b[1] !== 'ponte' && b[0] < 5); };
const mexe = v => { const x = v % G1, z = v / G1 | 0; for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const i = (z + b) * W + x + a; if (viaC[i] > 1 || obraEm(i)) return false; } return true; };
// dá para passar uma estrada aqui? devolve { e motivo, arv árvores no caminho }
export function olhaVia(v, solto) {
  const L = Math.hypot(v[4] - v[2], v[5] - v[3]); if (L < 1.5) return { e: 'Mova mais um pouco', arv: 0 }; if (Math.min(v[2], v[3], v[4], v[5]) < 5 || Math.max(v[2], v[3], v[4], v[5]) > W - 5) return { e: 'Longe demais', arv: 0 };
  let e = '', arv = 0, ped = 0; cada(v, v[1] / 2 + 1, (x, z, i) => { const [d] = dist(x + .5, z + .5, v); if (d < v[1] / 2 && obraEm(i)) e = 'Tem construção ou planta no caminho'; const n = natEm(i), s = n && NAT[n.k].s; if (s && d < v[1] / 2 + s * .7 && !NAT[n.k].peq) NAT[n.k].min ? ped++ : arv++; });
  let fundo = 0; for (let t = 0; t <= L; t++) if (!sobrePonte(v, t / L)) fundo = Math.min(fundo, alt(mix(v[2], v[4], t / L), mix(v[3], v[5], t / L))); if (!e && fundo < -1.3) e = 'Água funda. Faça uma ponte aqui'; if (!e && !solto && arv + ped) e = arv ? 'Corte ' + (arv > 1 ? 'as ' + arv + ' árvores' : 'a árvore') + ' do caminho' : 'Quebre as pedras do caminho'; return { e, arv, L };
}
const sobrePonte = (v, t) => coluna((mix(v[3], v[5], t) | 0) * W + (mix(v[2], v[4], t) | 0)).some(b => b[1] === 'ponte');
// a estrada alisa o terreno: rampa suave no comprimento e plana na largura
export function nivela(v) {
  const L = Math.hypot(v[4] - v[2], v[5] - v[3]), n = Math.max(2, Math.ceil(L)), h = [], out = {}; for (let i = 0; i <= n; i++) { const t = i / n; h.push(sobrePonte(v, t) ? CHAO : Math.max(.85, alt(mix(v[2], v[4], t), mix(v[3], v[5], t)))); }
  for (let k = 0; k < 14; k++) for (let i = 1; i < n; i++) h[i] = (h[i - 1] + h[i] * 2 + h[i + 1]) / 4; for (let i = 1; i <= n; i++) h[i] = clamp(h[i], h[i - 1] - .3, h[i - 1] + .3);
  const m = v[1] / 2; cada(v, m + 4, (x, z) => { const [d, t] = dist(x, z, v); if (d > m + 3.2) return; const j = z * G1 + x; if (!mexe(j)) return; const q = t * n, a = Math.min(n - 1, q | 0), p = mix(h[a], h[a + 1], q - a) , f = sm((d - m - .7) / 2.5), r = mix(p, rel[j], f); if (sobrePonte(v, t) && rel[j] < .5) return; if (Math.abs(r - rel[j]) > .02) out[j] = +(r || .01).toFixed(2); }); return out;
}
export function aplaina(x0, z0, x1, z1) { const out = {}; for (let z = z0 - 3; z <= z1 + 4; z++) for (let x = x0 - 3; x <= x1 + 4; x++) { if (x < 3 || z < 3 || x > W - 3 || z > W - 3) continue; const d = Math.hypot(Math.max(x0 - x, 0, x - x1 - 1), Math.max(z0 - z, 0, z - z1 - 1)), j = z * G1 + x; if (d > 3.2 || !mexe(j)) continue; const r = mix(CHAO, rel[j], sm(d / 3.2)); if (Math.abs(r - rel[j]) > .01) out[j] = +(r || .01).toFixed(2); } return out; }
export function olhaArea(x0, z0, x1, z1, solto) { let e = '', arv = 0, mx = 0; for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = z * W + x, h = alt(x + .5, z + .5), n = natEm(i); mx = Math.max(mx, h - CHAO); if (viaC[i] > 1) e = 'Aqui passa uma estrada'; if (h < -1.6) e = 'Água funda demais'; if (n && NAT[n.k].s && !NAT[n.k].peq) arv++; } if (mx > 8) e = 'Morro alto demais. Tire terra com a pá primeiro'; if (!e && arv && !solto) e = 'Tire árvores e pedras antes (' + arv + ')'; return { e, arv }; }
// pá: cava (-1) ou põe terra (1) em uma casa. Devolve as alturas novas ou o motivo
export function cava(i, s) {
  const x = i % W, z = i / W | 0; if (x < 4 || z < 4 || x > W - 5 || z > W - 5) return 'Longe demais'; if (viaC[i] > 1) return 'Aqui passa a estrada'; const n = natEm(i); if (n && NAT[n.k].s) return 'Tire isso daqui antes'; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (obraEm(i + b * W + a)) return 'Muito perto da construção';
  const out = {}, h = alt(x + .5, z + .5); if (s < 0 ? h < -4 : h > 11) return s < 0 ? 'Fundo demais' : 'Alto demais'; for (let b = -1; b <= 2; b++) for (let a = -1; a <= 2; a++) { const j = (z + b) * G1 + x + a, m = a >= 0 && a < 2 && b >= 0 && b < 2; if (m || mexe(j)) out[j] = +(rel[j] + s * (m ? .25 : .06) || .01).toFixed(2); } return out;
}
// monte (dh > 0) ou buraco (dh < 0) redondo: é o que a escavadeira e a caçamba fazem. Vale em qualquer lugar sem construção
export function monte(x, z, r, dh) {
  if (x < 6 || z < 6 || x > W - 6 || z > W - 6) return 'Longe demais'; const h0 = alt(x, z); if (dh < 0 ? h0 < -5 : h0 > 12) return dh < 0 ? 'Fundo demais' : 'Alto demais'; if (obraEm((z | 0) * W + (x | 0))) return 'Tem construção aqui'; const out = {}; for (let Z = Math.floor(z - r - 1); Z <= z + r + 1; Z++) for (let X = Math.floor(x - r - 1); X <= x + r + 1; X++) { const d = Math.hypot(X - x, Z - z); if (d > r + .9) continue; let ok = 1; for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) if (obraEm((Z + b) * W + X + a)) ok = 0; if (!ok) continue; const j = Z * G1 + X; out[j] = +(rel[j] + dh * (1 - sm(d / (r + .9))) * 1.15 || .01).toFixed(2); } return out;
}
export const viaEm = (x, z) => { let m = null, md = 0; for (const id in M.S.vias) { const v = M.S.vias[id], s = v[1] / 2 - dist(x, z, v)[0]; if (s > md) { md = s; m = id; } } return m; };
