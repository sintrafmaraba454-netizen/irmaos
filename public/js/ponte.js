/* Ponte de concreto: pista de asfalto, mureta, vigas, pilares que descem até o fundo do rio e as cabeceiras que prendem a ponte na terra. */
import * as THREE from './three.min.js';
import { Mod, cx, cil } from './modelos.js';
import { PONTE, alt, alturaPonte } from './mundo.js';
import { cena, tv } from './cena.js';
const CO = '#bdb9af', C2 = '#a9a59b', AS = '#4a4c50', feitas = {}; let ver = -1;
function monta(p) {
  const m = new Mod(), w = p.w / 2, n = Math.max(4, Math.round(p.L)), H = q => alturaPonte(p, q);
  // faixa ao longo da ponte entre dois pontos do corte (lado, altura), virada para a normal dada
  const fita = (a, b, mt, cor, q0 = 0, q1 = p.L, tr) => { const P = [], N = [], U = [], nx = b[1] - a[1], ny = a[0] - b[0], k = Math.hypot(nx, ny) || 1, e = [nx / k, ny / k], pt = (c, q) => [c[0], H(q) + c[1], q], N0 = Math.max(1, Math.round((q1 - q0) / p.L * n)); const la = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < N0; i++) { const s = q0 + (q1 - q0) * i / N0, t = q0 + (q1 - q0) * (tr ? i + tr : i + 1) / N0; for (const [c, q] of [[a, s], [b, s], [b, t], [a, s], [b, t], [a, t]]) { P.push(...pt(c, q)); N.push(e[0], e[1], 0); U.push(q * .5, c === a ? 0 : la * .5); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); m.add(g, mt, cor); };
  const tubo = (c, mt, cor, q0, q1) => c.forEach((a, i) => fita(a, c[(i + 1) % c.length], mt, Array.isArray(cor) ? cor[i] : cor, q0, q1)); // corte fechado, no sentido anti-horário visto de quem chega
  // laje com a pista em cima
  tubo([[w, 0], [-w, 0], [-w, -.42], [w, -.42]], 'reb', [AS, CO, C2, CO]);
  fita([w - .62, .012], [w - .74, .012], 'sol', '#e9e6dc'); fita([-w + .74, .012], [-w + .62, .012], 'sol', '#e9e6dc'); fita([.17, .012], [.09, .012], 'sol', '#d9a02c'); fita([-.09, .012], [-.17, .012], 'sol', '#d9a02c');
  // muretas
  for (const s of [1, -1]) { const x = s * (w - .02), c = [[x + .22, -.3], [x + .22, .82], [x - .0, .82], [x - .06, .3], [x - .24, .12], [x - .24, -.02], [x, -.3]], d = s > 0 ? c : c.map(([a, b]) => [2 * x - a, b]).reverse(); tubo(d, 'reb', CO); for (const q of [0, p.L]) m.add(cx(.52, 1.02, .5), 'reb', '#cfcbc0', { x: x, y: H(q) + .36, z: q + (q ? -.25 : .25) }); for (const q of [0, p.L]) for (let i = 0; i < 3; i++) m.add(cx(.54, .12, .52), 'sol', i % 2 ? '#2a2a2a' : '#e8b52c', { x: x, y: H(q) + .52 + i * .13, z: q + (q ? -.25 : .25) }); }
  // vigas por baixo
  for (const x of p.w > 5 ? [-w * .56, 0, w * .56] : [-w * .5, w * .5]) tubo([[x + .2, -.4], [x - .2, -.4], [x - .24, -.95], [x + .24, -.95]], 'reb', C2, .6, p.L - .6);
  const alto = (q, l) => alt(p.x + p.s * q + p.c * l, p.z + p.c * q - p.s * l);
  // pilares: travessa, dois fustes e a sapata no fundo do rio
  for (const q of p.pil) { const h = H(q) - .95; m.add(cx(p.w - .5, .55, 1), 'reb', CO, { y: h - .27, z: q }); m.add(cx(p.w, .02, .05), 'sol', '#1f2022', { y: H(q) + .008, z: q }); for (const s of [-1, 1]) { const x = s * p.w * .28, f = Math.min(alto(q, x), h - 1), L = h - .5 - f + .8; m.add(cil(.42, .45, L, 16), 'reb', CO, { x, y: f - .8 + L / 2, z: q }); if (f < -.1) { m.add(cil(.455, .465, .42, 16), 'reb', '#6f7262', { x, y: -.1, z: q }); m.add(cil(.47, .49, Math.max(.1, -f - .3), 16), 'reb', '#5b6354', { x, y: (-.3 + f) / 2, z: q }); } m.add(cx(1.7, .7, 1.7), 'reb', f < 0 ? '#737767' : C2, { x, y: f + .1, z: q }); } }
  // cabeceiras: muro de concreto dentro da terra, abas laterais e laje de entrada
  for (const e of [0, 1]) { const q = e ? p.L : 0, s = e ? -1 : 1, h = H(q); m.add(cx(p.w + .5, 3.4, 1.5), 'reb', C2, { y: h - 2.14, z: q + s * .75 }); m.add(cx(p.w + .5, .5, .9), 'reb', CO, { y: h - .68, z: q + s * 1.8 }); for (const l of [-1, 1]) { m.add(cx(.32, 2.6, 3.4), 'reb', CO, { x: l * (w + .5), y: h - 1.42, z: q - s * .5, ry: l * s * -.28 }); } m.add(cx(p.w - .1, .3, 1.8), 'reb', AS, { y: h - .135, z: q - s * .85 }); for (const [x, l, c] of [[w - .68, .12, '#e9e6dc'], [.68 - w, .12, '#e9e6dc'], [.13, .08, '#d9a02c'], [-.13, .08, '#d9a02c']]) m.add(cx(l, .01, 1.8), 'sol', c, { x, y: h + .02, z: q - s * .85 }); m.add(cx(p.w, .02, .07), 'sol', '#1f2022', { y: h + .006, z: q + s * .04 }); }
  const r = m.fim(), me = new THREE.Mesh(r.geo, r.mats); me.position.set(p.x, 0, p.z); me.rotation.y = p.h; me.castShadow = me.receiveShadow = !tv.l; return me;
}
export function desenhaPontes(eu) {
  if (ver !== PONTE.n) { ver = PONTE.n; const ch = new Set(); for (const p of PONTE.l) { const k = p.id + JSON.stringify([p.w, p.L, p.x, p.z, p.h, p.h1, p.h2]); ch.add(k); if (!feitas[k]) { feitas[k] = monta(p); cena.add(feitas[k]); } feitas[k].p = p; } for (const k in feitas) if (!ch.has(k)) { cena.remove(feitas[k]); feitas[k].geometry.dispose(); delete feitas[k]; } }
  for (const k in feitas) { const p = feitas[k].p; feitas[k].visible = Math.hypot(p.x + p.s * p.L / 2 - eu.x, p.z + p.c * p.L / 2 - eu.z) < (tv.l ? 90 : 170) + p.L / 2; }
}
