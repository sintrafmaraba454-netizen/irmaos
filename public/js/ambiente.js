/* O que se ouve em volta: passos, vozes dos bichos, água, vento, fogo, noite e motores. Cada celular calcula o seu. */
import { W, CHAO, LAGO, NAT, PECAS, BICHOS, CRESCE, GAL } from './config.js';
import { enxuto, viaC, rio, M, clamp, alt, costa, mata, comodo, coluna, topoB } from './mundo.js';
import { vista, fogos } from './cena.js'; import { motoresCarro } from './carros.js'; import { luzes as luzQueima } from './fogo.js';
import { J, eu, noite, hora } from './jogo.js';
import { som, em, onde, ouve, laco, passo1, abafa } from './som.js';
const DURO = { ponte: 1, bMadeira: 1, bTora: 1, laje: 1, escada: 1, pilar: 1 };
export function piso(x, z, py) { // de que é feito o chão onde a pessoa pisa
  const h = alt(x, z), i = (z | 0) * W + (x | 0), S = M.S; for (const b of coluna(i)) if (Math.abs(topoB(b, x, z) - py) < .2) return DURO[b[1]] ? 'p_madeira' : 'p_pedra'; if (S.piso[i]) return { pisoM: 'p_madeira', pisoP: 'p_pedra' }[S.piso[i].k] || 'p_folha'; if (viaC[i] === 3) return 'p_pedra'; if (viaC[i] || S.sol[i]) return 'p_areia';
  if (h < -.02 && !enxuto(x, z)) return 'p_agua'; if (h > (x < 128 && z < 128 ? 3.4 : 10)) return 'p_pedra'; const d = costa(x, z); if (d < 6.5) return 'p_areia'; return mata(x, z) > .5 ? 'p_folha' : 'p_grama';
}
function passos(p, meu) {
  if (p.x == null) return; const o = meu ? [1, 0] : onde(p.x, p.z, 15); if (!o) return; const k = Math.floor((p.an || 0) / Math.PI), py = p.py ?? alt(p.x, p.z); if (p.kp == null) p.kp = k; const v = o[0] * (meu ? .5 : .75);
  if (p.mont === 'carro') { p.kp = k; return; }
  if (p.mont === 'jangada') { if (p.mv && k !== p.kp && k % 3 === 0) som('nado', v * .7, o[1]); p.kp = k; return; }
  if (p.mont === 'cavalo') { if (p.mv && k !== p.kp) { const c = piso(p.x, p.z, py); passo1(c, v * 1.1, .72); setTimeout(() => passo1(c, v * .8, .8), 90); } p.kp = k; return; }
  if (p.nada) { p.tn = (p.tn || 0) - p.dtS; if (p.mv && p.tn <= 0) { p.tn = p.corre ? .75 : 1.05; som('nado', v * (vista.sub ? .5 : 1), o[1]); } p.kp = k; return; }
  if (p.esc) { if (p.mv && k !== p.kp) som('folha', v * .5, o[1]); p.kp = k; return; }
  if (meu) { if (!p.no) p.voo = (p.voo || 0) + p.dtS; else { if (p.voo > .25) { passo1(piso(p.x, p.z, py), Math.min(1, .5 + p.voo * .5), .8); } p.voo = 0; } if (!p.no) { p.kp = k; return; } }
  if (p.mv && k !== p.kp) passo1(piso(p.x, p.z, py), v * (p.corre ? 1.25 : .9)); p.kp = k;
}
// [de quantos em quantos segundos fala, de quão longe se ouve, volume]
const VOZ = { galinha: [11, 17, .6], porco: [15, 18, .7], carneiro: [19, 24, .7], cabra: [19, 24, .7], vaca: [24, 34, .85], cavalo: [26, 28, .75], cachorro: [30, 28, .7], capivara: [22, 14, .7], onca: [22, 40, .9], raposa: [16, 30, .6], macaco: [15, 30, .7], jacare: [34, 18, .8], sucuri: [30, 10, .6], caranguejo: [12, 6, .5], piranha: [20, 6, .3], bemtevi: [13, 42, .9], sabia: [15, 40, .9], canario: [14, 36, .8], sanhaco: [15, 36, .8], tiesangue: [16, 36, .8], beijaflor: [12, 16, .8], papagaio: [20, 44, .7], tucano: [24, 40, .7], arara: [22, 48, .7], araraV: [22, 48, .7] };
for (const k of GAL) VOZ[k] = BICHOS[k].galo ? [70, 34, .7] : VOZ.galinha;
const PESO = { vaca: .5, cavalo: .55, porco: .3, onca: .22, capivara: .22, carneiro: .22, cabra: .2 };
function bichos(dt, n) {
  for (const id in J.bichos) { const b = J.bichos[id], V = VOZ[b.k]; if (b.den) continue;
    if (V) { if (b.vz == null) b.vz = Math.random() * V[0]; if ((b.vz -= dt) <= 0) { b.vz = V[0] * (.5 + Math.random()); const q = BICHOS[b.k]; if (n && !q.mau && !q.agua && Math.random() < .85) continue; const f = b.i != null && b.i < CRESCE; em(GAL.has(b.k) ? f ? 'pintinho' : q.galo ? 'galo' : 'galinha' : b.k, b.x, b.z, V[1], V[2] * (f ? .7 : 1)); } }
    if (PESO[b.k] && b.m && !(b.own && M.S.bic[id] && M.S.bic[id].by === eu.id)) { const k = Math.floor((b.fs || 0) / 3.1); if (k !== b.kp) { b.kp = k; const o = onde(b.x, b.z, 9); if (o) passo1(piso(b.x, b.z, 9), o[0] * PESO[b.k], .75); } } }
}
let tAve = 3, tSapo = 4, tFolha = 6, tOnda = 0, galou = 0, tF = 0, pF = null;
export function ambiente(dt) {
  ouve.x = eu.x; ouve.z = eu.z; ouve.yaw = vista.fp ? vista.yaw : Math.PI; const n = noite(), h = hora(), x = eu.x, z = eu.z, casa = comodo[(z | 0) * W + (x | 0)] > 0, fora = casa ? .4 : 1, f = mata(x, z), sub = !!vista.sub; abafa(sub);
  eu.dtS = dt; passos(eu, 1); for (const k in J.outros) { J.outros[k].dtS = dt; passos(J.outros[k]); } bichos(dt, n);
  const dm = Math.max(0, costa(x, z)), dl0 = Math.max(0, Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz) - 1) * LAGO.rx, dl = Math.min(dl0, Math.max(0, -rio(x, z)[0]));
  laco('mar', sub ? .3 : clamp(1 - dm / 26, 0, 1) ** 1.6 * .4 * fora, sub ? .6 : 1); laco('vento', (.05 + f * .06 + clamp((alt(x, z) - 2) / 6, 0, 1) * .16) * fora * (.8 + Math.sin(M.S.t * .21) * .35), .9 + Math.sin(M.S.t * .13) * .12);
  laco('grilos', n && !sub ? .2 * fora : 0); laco('brejo', n && !sub ? clamp(1 - dl / 16, 0, 1) * .22 * fora : 0);
  if ((tF -= dt) <= 0) { tF = .3; pF = null; let md = 10; for (const q of [...fogos, ...luzQueima()]) { if (q.k === 'lampiao') continue; const d = Math.hypot(q.x - x, q.z - z); if (d < md) { md = d; pF = q; } } } { const o = pF && onde(pF.x, pF.z, 10); laco('fogo', o ? o[0] * (pF.k === 'tocha' ? .22 : .5) : 0, 1, o ? o[1] : 0); }
  if (!sub) { if (!n && (tAve -= dt) < 0) { tAve = (f > .5 ? 2.5 : 5) + Math.random() * 7; som('passarim', (.18 + Math.random() * .3) * fora, Math.random() * 1.6 - .8); } if (n && dl < 24 && (tSapo -= dt) < 0) { tSapo = 1.5 + Math.random() * 5; som('sapo', clamp(1 - dl / 24, 0, 1) * .6 * fora, Math.random() * 1.6 - .8); } if (f > .5 && (tFolha -= dt) < 0) { tFolha = 7 + Math.random() * 14; som('ramo', .12 + Math.random() * .12, Math.random() * 1.4 - .7); } }
  if (h > 5.6 && h < 6.6) { if (!galou) { galou = 1; const g = Object.values(J.bichos).find(b => BICHOS[b.k].galo && b.own); if (g) em('galo', g.x, g.z, 60); } } else galou = 0;
  // motores: o seu e os dos amigos
  const m = { serra: [0, 1, 0], serraC: [0, 1, 0], roca: [0, 1, 0] }; for (const p of [eu, ...Object.values(J.outros)]) { if (p.x == null || !(p.fer === 'motosserra' || p.fer === 'rocadeira')) continue; const li = p.motor || 0, le = p === eu ? eu.motT > 0 : 0; if (!li && !le) continue; const o = p === eu ? [1, 0] : onde(p.x, p.z, 45); if (!o) continue; const poe = (k, v, r) => { v *= o[0]; if (v > m[k][0]) m[k] = [v, r, o[1]]; }; if (p.fer === 'rocadeira') poe('roca', li ? .5 : .2, li ? (p.corta ? 2.05 : 2.35) : 1.1); else if (p.corta && li) { poe('serraC', .55, .94); poe('serra', .2, .9); } else poe('serra', li ? .45 : .16, li ? 1.18 : .55); }
  for (const k in m) laco(k, ...m[k]); motoresCarro();
}
