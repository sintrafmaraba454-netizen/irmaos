/* Pássaros, bichos da água e armadilhas. Só o celular dono da sala calcula. */
import { W, LAGO, NAT, PECAS, BICHOS } from './config.js';
import { doce, natT, M, clamp, hash, alt, mata, costa, natEm, bate } from './mundo.js';
export const X = {}; // ferramentas do jogo.js (J, mu, todos, morde, ganha, noite, gente)
const R = Math.random;

/* ---- árvores altas, onde os pássaros pousam e fazem ninho ---- */
export const escalaNat = i => .85 + hash(i % W, i / W | 0, 42) * .4;
export const temNinho = i => { const n = natEm(i); return !!n && n.k === 'arvore2' && (hash(i % W, i / W | 0, 77) < .16 || !!(M.S && M.S.nin && M.S.nin[i])); };
let altas = null, altasT = -99; function arvores() { if (!altas || M.S.t - altasT > 20 || M.S.t < altasT) { altasT = M.S.t; altas = []; const g = X.gente(); for (const l of natT) { if (!l.length || !g.some(p => Math.abs(p.x - l[0] % W) < 130 && Math.abs(p.z - (l[0] / W | 0)) < 130)) continue; for (const i of l) { const n = natEm(i); if (n && NAT[n.k].copa && g.some(p => Math.hypot(p.x - i % W, p.z - (i / W | 0)) < 95)) altas.push(i); } } } return altas; }
export const zera = () => { altas = null; };
export const topo = i => { const n = natEm(i), x = i % W + .5, z = (i / W | 0) + .5; return n ? alt(x, z) + NAT[n.k].copa * escalaNat(i) : alt(x, z) + 5; };
function arvorePerto(x, z, r, r0 = 5) { const l = arvores(); if (!l.length) return -1; let m = -1, md = 1e9; for (let t = 0; t < 26; t++) { const i = l[R() * l.length | 0], d = Math.hypot(i % W + .5 - x, (i / W | 0) + .5 - z), q = Math.abs(d - (r0 + R() * r)) - (temNinho(i) ? 6 : 0); if (d > r0 && q < md) { md = q; m = i; } } return m; }
const pousoEm = i => { const a = hash(i, 5, 5) * 6.28 + R(); return [i % W + .5 + Math.cos(a) * .35, (i / W | 0) + .5 + Math.sin(a) * .35, topo(i) - .1]; };
export function nasceAve(k) { const l = arvores(); if (!l.length) return null; for (let t = 0; t < 30; t++) { const i = l[R() * l.length | 0]; if (X.gente().some(p => Math.hypot(p.x - i % W, p.z - (i / W | 0)) < 9)) continue; return pousoEm(i); } return null; }

function voaPara(b, x, z, y, est) { b.v0 = [b.x, b.z, b.yy]; b.v1 = [x, z, y]; b.vd = Math.max(1, Math.hypot(x - b.x, z - b.z)); b.vp = 0; b.est = 1; b.dep = est; }
export function ave(b, q, dt, js) {
  const S = M.S, noite = X.noite(); if (b.yy == null) { b.yy = alt(b.x, b.z) + (b.y || 5); b.est = 0; }
  if (b.ar != null && b.est !== 1) return naArapuca(b, dt, js);
  const susto = b.irado > 0 || js.some(p => Math.hypot(p.x - b.x, p.z - b.z, ((p.py ?? 1) + 1 - b.yy) * .8) < (b.est === 2 ? 5 : 2.6));
  if (b.est === 1) { // voando: sobe em arco e desce no pouso
    b.vp += q.v * (susto ? 1.35 : 1) * dt / b.vd; const t = Math.min(1, b.vp), s = t * t * (3 - 2 * t), arco = Math.min(4.5, 1 + b.vd * .13) * Math.sin(Math.PI * t), ond = q.ave === 1 ? Math.sin(b.vp * b.vd * 2.2) * .16 : 0; const nx = b.v0[0] + (b.v1[0] - b.v0[0]) * t, nz = b.v0[1] + (b.v1[1] - b.v0[1]) * t; if (t < .97) b.ang = Math.atan2(b.v1[0] - b.v0[0], b.v1[1] - b.v0[1]) + Math.sin(b.vp * 6) * .12; b.x = nx; b.z = nz; b.yy = Math.max(b.v0[2] + (b.v1[2] - b.v0[2]) * s + arco + ond, alt(nx, nz) + .1); b.m = 1; b.vel = 4;
    if (t >= 1) { b.yy = b.v1[2]; b.pp = .8; b.est = b.dep; b.m = 0; b.w = b.est === 2 ? 4 + R() * 7 : 7 + R() * 16; if (b.noN != null) { const v = S.nin[b.noN] || 0; if (v < 5 && natEm(b.noN)) X.mu('nin', b.noN, v + 1); b.w = v >= 4 ? 18 + R() * 20 : 3 + R() * 2; b.noN = null; } }
  } else { b.m = 0; if (b.w <= 0 || susto) { if (noite && !susto) { b.w = 12; return fim(b); }
      if (!susto && q.ave === 1 && R() < .35) for (let t = 0; t < 12; t++) { const a = R() * 6.28, d = 4 + R() * 14, x = clamp(b.x + Math.cos(a) * d, 8, W - 8), z = clamp(b.z + Math.sin(a) * d, 8, W - 8), h = alt(x, z); if (h > .3 && h < 2.5 && mata(x, z) < .5 && !bate(x, z, .3, 1) && !js.some(p => Math.hypot(p.x - x, p.z - z) < 7)) { voaPara(b, x, z, h + .02, 2); return fim(b); } }
      // ninho: escolhe uma árvore grande, busca capim no chão e volta até terminar; depois fica chocando
      if (!susto && !noite && b.nh != null) { const nd = natEm(b.nh), v = S.nin[b.nh] || 0; if (!nd || nd.k !== 'arvore2' || b.nv > 14) { b.nh = null; b.nv = 0; } else { const X0 = b.nh % W + .5, Z0 = (b.nh / W | 0) + .5; if (b.leva || v >= 5) { b.leva = 0; b.nv = (b.nv || 0) + 1; b.noN = b.nh; voaPara(b, X0 + .1, Z0, topo(b.nh) - .4, 0); return fim(b); } for (let t = 0; t < 14; t++) { const a = R() * 6.28, d = 2 + R() * 8, x = clamp(X0 + Math.cos(a) * d, 8, W - 8), z = clamp(Z0 + Math.sin(a) * d, 8, W - 8), h = alt(x, z); if (h > .3 && h < 9 && !bate(x, z, .3, 1)) { b.leva = 1; voaPara(b, x, z, h + .02, 2); return fim(b); } } b.nh = null; } }
      if (!susto && !noite && b.nh == null && R() < .22) { let m = null, md = 40; for (const i of arvores()) { const n = natEm(i); if (!n || n.k !== 'arvore2') continue; const v = S.nin[i] || 0, d = Math.hypot(i % W - b.x, (i / W | 0) - b.z) + R() * 14 - (v && v < 5 ? 12 : 0); if (d < md && (v || !temNinho(i)) && !Object.values(X.J.bichos).some(o => o.nh === i)) { md = d; m = i; } } if (m != null && (S.nin[m] || Object.keys(S.nin).length < 70)) { b.nh = m; b.nv = 0; b.w = .5; return fim(b); } }
      const i = arvorePerto(b.x, b.z, susto ? 26 : 34); if (i >= 0) { const [x, z, y] = pousoEm(i); voaPara(b, x, z, y, 0); } else b.w = 3; b.irado = 0;
    } else if (b.est === 2 && R() < dt * 1.5) { b.ang += (R() - .5) * 2; } else if (R() < dt * .12) b.ang += (R() - .5) * 2.4;
  } fim(b);
}
/* arapuca: um passarinho vem voando, desce a uns passos, chega pulando e bicando o chão, entra e come a isca até a arapuca cair */
const ESP = {}; function naArapuca(b, dt, js) {
  const S = M.S, i = b.ar, o = S.obj[i], x = i % W + .5, z = (i / W | 0) + .5; b.m = 0; b.ge = 0; if (!o || !o.isca || o.pego) { b.ar = null; b.w = 0; return fim(b); }
  if (js.some(p => Math.hypot(p.x - x, p.z - z) < 3.1)) { b.ar = null; b.irado = 2; b.w = 0; ESP[i] = S.t + 9; return fim(b); } // alguém chegou perto demais
  if (b.est !== 2) { for (let t = 0; t < 24; t++) { const a = R() * 6.28, d = 2.2 + R() * .9, X0 = x + Math.cos(a) * d, Z0 = z + Math.sin(a) * d; if (t < 20 && (bate(X0, Z0, .2, 1) || Math.abs(alt(X0, Z0) - alt(x, z)) > .6)) continue; voaPara(b, X0, Z0, alt(X0, Z0) + .02, 2); break; } return fim(b); }
  const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (b.hp1 > 0) { const q = Math.min(dt, b.hp1); b.hp1 -= dt; b.x += Math.sin(b.ang) * b.hv * q; b.z += Math.cos(b.ang) * b.hv * q; b.yy = alt(b.x, b.z) + .02 + Math.sin(Math.PI * Math.max(0, b.hp1) / .24) * .11; b.m = 1; if (b.hp1 <= 0) { b.pp = .2 + R() * .5; b.bic = R() < .55; } return fim(b); }
  b.yy = alt(b.x, b.z) + .02; if (d < .24) { b.ge = 1; b.co = (b.co || 0) + dt; if (b.co > 3.4) { X.mu('obj', i, { ...o, pego: b.k, isca: 0 }); X.todos({ t: 'som', k: 'passarim', x, z }); X.todos({ t: 'fx', f: 'poe', i }); delete X.J.bichos[b.id]; } return fim(b); }
  b.co = 0; b.pp = (b.pp ?? .8) - dt; if (b.bic) b.ge = 1; if (b.pp <= 0) { b.bic = 0; b.ang = Math.atan2(dx, dz) + (d > .9 ? (R() - .5) * .7 : 0); b.hp1 = .24; b.hv = Math.min(.34, d) / .24; } fim(b);
}
function chamaAve(i, x, z) { // o passarinho mais perto vai para a arapuca; sem nenhum por perto, um chega voando de longe
  const J = X.J, S = M.S; if (Object.values(J.bichos).some(b => b.ar === i)) return; if (!(ESP[i] > 0) || ESP[i] - S.t > 20) ESP[i] = S.t + 3 + R() * 5; if (S.t < ESP[i]) return; ESP[i] = S.t + 12; const l = PECAS.arapuca.pega; let m = null, md = 55;
  for (const k in J.bichos) { const b = J.bichos[k]; if (b.own || b.ar != null || b.est === 1 || !l.includes(b.k)) continue; const d = Math.hypot(b.x - x, b.z - z); if (d > 7 && d < md) { md = d; m = b; } }
  if (!m) { const a = R() * 6.28, X0 = clamp(x + Math.cos(a) * 32, 5, W - 5), Z0 = clamp(z + Math.sin(a) * 32, 5, W - 5); m = X.solto(l[R() * l.length | 0], X0, Z0); m.yy = alt(X0, Z0) + 11; m.est = 0; } m.ar = i; m.nh = null; m.leva = 0; m.irado = 0; m.bic = 0; m.hp1 = 0;
}
const fim = b => { b.y = Math.max(.01, b.yy - alt(b.x, b.z)); b.pos = b.est === 1 ? 0 : 1; };

/* ---- jacaré, sucuri e piranha: ficam na deles até alguém bater ---- */
const LIM = { jacare: .32, sucuri: .22, piranha: -.95 };
// um canto de água doce perto de alguém. perto = [x, z]: continua na mesma água
export function lugarAgua(k, perto) {
  const g = X.gente(); if (k === 'piranha' && !perto) for (const id in X.J.bichos) { const o = X.J.bichos[id]; if (o.k === k && Math.random() < .8) { perto = [o.x, o.z]; break; } }
  for (let t = 0; t < 160; t++) { const p = perto || (g.length ? (q => [q.x, q.z])(g[R() * g.length | 0]) : [LAGO.x, LAGO.z]), a = R() * 6.28, d = perto ? R() * (k === 'piranha' ? 3 : 11) : 9 + R() * 75, x = p[0] + Math.cos(a) * d, z = p[1] + Math.sin(a) * d; if (x < 4 || z < 4 || x > W - 4 || z > W - 4 || !doce(x, z)) continue; const h = alt(x, z); if (k === 'piranha' ? h < -1.4 : h < .1 && h > -1.6) return [x, z]; } return null;
}
export function aquatico(b, q, dt, js) {
  const lim = LIM[b.k], n = X.noite(); let v = q.v * .5, alvo = null; b.m = 0; b.vel = 1.2;
  if (b.irado > 0) { let md = 15; for (const p of js) { if (p.esc || p.mont === 'jangada') continue; const h = alt(p.x, p.z), d = Math.hypot(p.x - b.x, p.z - b.z); if (h > lim + (b.k === 'jacare' ? .45 : .12) || (p.py ?? h) > h + 1.3 && h > -.5) continue; if (d < md) { md = d; alvo = p; } }
    if (alvo) { b.corre = 1; b.tx = alvo.x; b.tz = alvo.z; v = q.corre; const al = b.k === 'piranha' ? .75 : 1.45; if (md < al) { b.ang = Math.atan2(alvo.x - b.x, alvo.z - b.z); if (b.cd <= 0) { b.cd = b.k === 'piranha' ? 1.1 + R() : b.k === 'sucuri' ? 1.6 : 2.1; X.morde(b, alvo, q.dano); b.nm = (b.nm || 0) + 1; if (b.nm > (b.k === 'piranha' ? 3 : 4)) { b.nm = 0; b.irado = 0; b.w = 0; } } v = 0; } } else b.irado = Math.min(b.irado, 2); }
  if (!alvo) { if (b.k === 'piranha') { const c = b.car = b.car || { s: Math.floor(R() * 99) }; const g = Math.floor(M.S.t / 9), a = hash(g, 3, 9) * 6.28, r = .25 + hash(g, 4, 9) * .3; const lg = Math.hypot(b.hx - LAGO.x, b.hz - LAGO.z) < 14, ox = lg ? LAGO.x : b.hx, oz = lg ? LAGO.z : b.hz; b.tx = ox + Math.cos(a) * (lg ? LAGO.rx : 9) * r + Math.cos(c.s + M.S.t * .8) * 1.3; b.tz = oz + Math.sin(a) * (lg ? LAGO.rz : 9) * r + Math.sin(c.s * 1.7 + M.S.t * .7) * 1.3; v = q.v; } else if (b.w <= 0) { b.w = 6 + R() * 14; b.pausa = R() < .55; const p = lugarAgua(b.k, [b.x, b.z]); if (p) [b.tx, b.tz] = p; } if (b.pausa && b.k !== 'piranha') v = 0; }
  if (v > 0 && b.tx != null) { const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz); if (d > .2) { let a = Math.atan2(dx, dz) - b.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); b.ang += clamp(a, -dt * (alvo ? 5 : 1.8), dt * (alvo ? 5 : 1.8)); const s = Math.min(d, v * dt), nx = b.x + Math.sin(b.ang) * s, nz = b.z + Math.cos(b.ang) * s, h = alt(nx, nz); if (h < lim + (alvo && b.k === 'jacare' ? .45 : 0)) { b.x = nx; b.z = nz; b.m = 1; } else { b.w = 0; b.ang += dt * 2.5; } } }
  const h = alt(b.x, b.z), y = b.k === 'piranha' ? clamp(alvo ? (alvo.py ?? -1.3) + .7 : -1.1 + Math.sin(M.S.t * .6 + (b.car ? b.car.s : 0)) * .35, h + .3, -.35) : Math.max(h, b.k === 'jacare' ? -.3 : -.12); b.yy = b.yy == null ? y : b.yy + (y - b.yy) * Math.min(1, dt * 3); b.y = +(b.yy - h).toFixed(2);
}

/* ---- armadilha de chão: bicho solto por perto vem comer a isca ---- */
export function armadilhas(js) {
  const S = M.S, J = X.J; for (const i in S.obj) { const o = S.obj[i], p = PECAS[o.k]; if (!p.isca || !o.isca || o.pego) continue; const x = i % W + .5, z = (i / W | 0) + .5; if (o.k === 'arapuca') { if (!js.some(g => Math.hypot(g.x - x, g.z - z) < 3.1)) chamaAve(+i, x, z); continue; } const longe = !js.some(g => Math.hypot(g.x - x, g.z - z) < 5.5); if (!longe) continue;
    if (o.k === 'armadilha') { let m = null, md = 24; for (const k in J.bichos) { const b = J.bichos[k]; if (b.own || !p.pega.includes(b.k)) continue; const d = Math.hypot(b.x - x, b.z - z); if (d < md) { md = d; m = b; } } if (m) { m.at = +i; if (md < 1.25) { pegou(i, o, m.k); delete J.bichos[m.id]; continue; } } }
    if (S.t - (o.ti || S.t) > 75 && R() < .05) pegou(i, o, 'coelho'); } }
function pegou(i, o, k) { X.mu('obj', +i, { ...o, pego: k, isca: 0 }); X.todos({ t: 'toast', s: (o.k === 'arapuca' ? 'A arapuca pegou: ' : 'A armadilha pegou: ') + BICHOS[k].n, som: 'pega' }); }
export function vaiArmadilha(b, dt, vai) { const o = M.S.obj[b.at]; if (!o || !o.isca || o.pego) { b.at = 0; return false; } vai(b, b.at % W + .5, (b.at / W | 0) + 1.35, 1.6, dt); return true; }
