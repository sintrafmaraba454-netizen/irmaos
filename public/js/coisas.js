/* Coisas de casa: energia, luz, televisão, som, balde, isqueiro e os botões de cada móvel novo. */
import * as THREE from './three.min.js';
import { W, CHAO, ITENS, PECAS } from './config.js';
import { M, clamp, alt, doce, dim, objEm } from './mundo.js';
import { cena } from './cena.js';
import { K } from './carros.js';
import { TELA } from './modloja.js';
import { som, instr, volEm as ouve } from './som.js';
import { abreLoja, acaoLoja, ageLoja } from './loja.js';
import { jogo, instrumento, estudio, rotuloMesa, mesaChao } from './jogos.js';
/* ---- energia: placa solar alimenta tudo em volta; postes levam mais longe. A bateria da placa segura a noite ---- */
export const EN = { on: new Set(), tv: [], cx: [], n: 0 }; let fios = null; const AL = 26, SERVE = 11;
const meio = (i, o) => { const [w, h] = dim(o); return [i % W + w / 2, (i / W | 0) + h / 2]; };
export function energia(ry) { // chamada quando a construção muda
  const S = M.S, no = [], en = []; EN.on.clear(); EN.tv.length = EN.cx.length = 0; for (const i in S.obj) { const o = S.obj[i]; if (o.k === 'poste' || o.k === 'placaSolar') { const [x, z] = meio(+i, o); no.push({ x, z, p: o.k === 'poste', g: no.length, y: alt(x, z) }); } else if (PECAS[o.k].en) en.push([+i, o, ...meio(+i, o)]); }
  const raiz = a => { while (no[a].g !== a) a = no[a].g; return a; }, ar = []; for (let a = 0; a < no.length; a++) for (let b = a + 1; b < no.length; b++) { const d = Math.hypot(no[a].x - no[b].x, no[a].z - no[b].z); if (d < AL && (no[a].p || no[b].p)) ar.push([d, a, b]); } ar.sort((a, b) => a[0] - b[0]); const P = [], L = []; for (const [d, a, b] of ar) { const x = raiz(a), y = raiz(b); if (x === y) continue; no[x].g = y; L.push([no[a], no[b], d]); }
  const viva = new Set(); no.forEach((n, i) => { if (!n.p) viva.add(raiz(i)); }); for (const [i, o, x, z] of en) if (no.some((n, q) => viva.has(raiz(q)) && Math.hypot(n.x - x, n.z - z) < SERVE)) { EN.on.add(i); const q = no.reduce((m, n) => { const d = Math.hypot(n.x - x, n.z - z); return n.p && d < SERVE && d < m[1] ? [n, d] : m; }, [null, 99]); if (q[0]) L.push([q[0], { x, z, y: alt(x, z), f: 1 }, q[1]]); if (o.li && o.k === 'tv') EN.tv.push([x, z, S.piso[i] ? CHAO + .12 : alt(x, z), -(o.r || 0) * Math.PI / 2]); if (o.li && o.k === 'caixaSom') EN.cx.push([x, z]); }
  for (const [a, b, d] of L) for (const s of b.f ? [0] : [-.7, .7]) { const ya = a.y + (a.p ? s ? 6.85 : 5.9 : 1.2), yb = b.y + (b.f ? 1 : b.p ? 6.85 : 1.2); let v = null; for (let i = 0; i <= 10; i++) { const t = i / 10, q = [a.x + (b.x - a.x) * t + (a.p ? s : 0) * (1 - t) + (b.p ? s : 0) * t, ya + (yb - ya) * t - Math.sin(Math.PI * t) * Math.min(1.1, d * .05), a.z + (b.z - a.z) * t]; if (v) P.push(...v, ...q); v = q; } }
  if (!fios) { fios = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x1b1b1d })); fios.frustumCulled = false; cena.add(fios); } fios.geometry.dispose(); fios.geometry = new THREE.BufferGeometry(); fios.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); fios.visible = P.length > 0; EN.n = no.length;
}
/* ---- televisão: três programas desenhados na hora ---- */
let tT = 0; export function programa(dt) {
  if (!EN.tv.length || !TELA.c || (tT -= dt) > 0) return; tT = .12; if (!EN.tv.some(q => Math.hypot(q[0] - K.eu.x, q[1] - K.eu.z) < 22)) return; const g = TELA.c, t = M.S.t, p = Math.floor(t / 14) % 3; g.fillStyle = '#0b1020'; g.fillRect(0, 0, 160, 90);
  if (p === 0) { g.fillStyle = '#2f8f45'; g.fillRect(0, 22, 160, 68); g.fillStyle = '#6fb8e8'; g.fillRect(0, 0, 160, 22); g.strokeStyle = '#ffffffb0'; g.beginPath(); g.moveTo(80, 22); g.lineTo(80, 90); g.stroke(); g.beginPath(); g.arc(80, 56, 14, 0, 7); g.stroke(); for (let i = 0; i < 10; i++) { const x = 80 + Math.sin(t * (.5 + i * .06) + i * 2) * 66, y = 56 + Math.cos(t * (.6 + i * .05) + i) * 26; g.fillStyle = i % 2 ? '#e0b32c' : '#d9352b'; g.fillRect(x, y, 4, 7); } g.fillStyle = '#fff'; g.beginPath(); g.arc(80 + Math.sin(t * 1.7) * 60, 56 + Math.cos(t * 2.3) * 24, 2.4, 0, 7); g.fill(); g.fillStyle = '#000a'; g.fillRect(4, 4, 58, 12); g.fillStyle = '#fff'; g.font = 'bold 9px sans-serif'; g.fillText('ILHA 2 x 1 MATA', 7, 13); }
  else if (p === 1) { g.fillStyle = '#2f5f9f'; g.fillRect(0, 0, 160, 90); g.fillStyle = '#dba57a'; g.fillRect(66, 22, 26, 28); g.fillStyle = '#40281a'; g.fillRect(64, 16, 30, 10); g.fillStyle = '#17324f'; g.fillRect(52, 50, 54, 40); g.fillStyle = '#8f3a1e'; if (Math.sin(t * 9) > 0) g.fillRect(74, 42, 10, 3); g.fillStyle = '#c8352a'; g.fillRect(0, 72, 160, 14); g.fillStyle = '#fff'; g.font = 'bold 10px sans-serif'; g.fillText('PLANTÃO: onça vista perto da lagoa   ', 160 - (t * 26 % 340), 83); }
  else { const h = t * 30 % 360; for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(${h + i * 45},70%,55%)`; g.fillRect(i * 20, 0, 20, 90); } g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('SHOW DA ILHA', 80, 40 + Math.sin(t * 5) * 4); for (let i = 0; i < 5; i++) g.fillRect(40 + i * 18, 84 - Math.abs(Math.sin(t * 6 + i)) * 28, 10, 30); g.textAlign = 'left'; } TELA.t.needsUpdate = true;
}
/* ---- caixa de som: toca a batida feita no estúdio ---- */
const PAD = 'x...x...x...x...|....x.......x...|x.x.x.x.x.x.x.x.|1..1..3.1..1..5.|....5...7...5.8.'; let ct = { q: 0, n: 0 }; export const NOTA = [0, 0, 2, 3, 5, 7, 8, 10, 12];
export function tocaPasso(p, n, v) { const l = p.split('|'); if (l[0] && l[0][n] !== '.') instr('bateria', 0, v); if (l[1] && l[1][n] !== '.') instr('bateria', 1, v); if (l[2] && l[2][n] !== '.') instr('bateria', 2, v * .6); if (l[3] && l[3][n] > '0') instr('baixo', 33 + NOTA[+l[3][n]], v); if (l[4] && l[4][n] > '0') instr('teclado', 57 + NOTA[+l[4][n]], v * .5); }
export function musica(dt) { if (K.batendo || !EN.cx.length) return; let v = 0; for (const [x, z] of EN.cx) { const o = ouve(x, z, 26); if (o) v = Math.max(v, o); } if (v < .02) return; ct.q -= dt; if (ct.q <= 0) { ct.q = Math.max(.02, ct.q + .142); let p = PAD; for (const i in M.S.obj) if (M.S.obj[i].k === 'mesaSom' && M.S.obj[i].st) { p = M.S.obj[i].st; break; } tocaPasso(p, ct.n = (ct.n + 1) % 16, v * .7); } }

/* ---- botão de cada móvel ---- */
const semLuz = k => { if (EN.on.has(+k)) return 0; K.toast('Sem energia. Ponha uma placa solar ou um poste ligado por perto', null, 'nao'); return 1; }, liga = (k, o, a, b) => [o.li ? b : a, () => { if (!o.li && semLuz(k)) return; K.pede({ a: 'liga', i: +k }); som('clique'); }];
export function botaoDe(k, o) {
  switch (o.k) {
    case 'tv': return liga(k, o, 'Ligar TV', 'Desligar TV'); case 'luminaria': return o.li === 0 ? ['Acender', () => semLuz(k) || K.pede({ a: 'liga', i: +k })] : EN.on.has(+k) ? ['Apagar', () => K.pede({ a: 'liga', i: +k })] : ['Acender', () => semLuz(k)]; case 'caixaSom': return liga(k, o, 'Ligar som', 'Desligar som');
    case 'vela': return [o.li ? 'Apagar vela' : 'Acender vela', () => { if (!o.li && !(K.inv().isqueiro > 0)) return K.toast('Precisa de um isqueiro', null, 'nao'); K.pede({ a: 'liga', i: +k }); }];
    case 'console': return ['Jogar videogame', () => { if (semLuz(k)) return; let ok = 0; for (const i in M.S.obj) { const q = M.S.obj[i]; if (q.k === 'tv' && Math.hypot(i % W - k % W, (i / W | 0) - (k / W | 0)) < 6) { ok = 1; if (!q.li) K.pede({ a: 'liga', i: +i }); } } if (!ok) return K.toast('Ponha uma televisão perto do videogame', null, 'nao'); jogo('console', k); }];
    case 'sinuca': return [rotuloMesa(k) || 'Jogar sinuca', () => jogo('sinuca', k)]; case 'mesaJogo': return [rotuloMesa(k) || 'Jogar', () => jogo('mesa', k)]; case 'bateria': return ['Tocar bateria', () => instrumento('bateria', k)]; case 'teclado': return ['Tocar teclado', () => semLuz(k) || instrumento('teclado', k)]; case 'violaoP': return ['Tocar violão', () => instrumento('violao', k)]; case 'guitarraP': return ['Tocar guitarra', () => instrumento('guitarra', k)];
    case 'mesaSom': return ['Gravar batida', () => semLuz(k) || estudio(+k)]; case 'microfone': return ['Cantar', () => K.fala('♪ Lá lá lá ♪')]; case 'poco': case 'filtro': if (mao() === 'balde') return ['Encher balde', () => K.pede({ a: 'balde', m: 'enche' })];
  } return null;
}
const mao = () => K.eu.barra && K.inv()[K.eu.barra[K.eu.sel]] > 0 ? K.eu.barra[K.eu.sel] : null;
/* ---- botão do item que está na mão ---- */
export function acaoMao(frente) {
  const k = mao(), q = k && ITENS[k]; const lj = acaoLoja(); if (lj) return lj; const mc = mesaChao(); if (mc) return mc; if (!q) return null; const e = K.eu; if (e.nada || e.mont) return null;
  if (q.casa) return { s: 'Colocar ' + q.n.toLowerCase(), f: () => K.ui.poeItem(q.casa) }; if (k === 'violao' || k === 'guitarra') return { s: 'Tocar', f: () => instrumento(k) }; if (k === 'domino' || k === 'cartas') { const [x, z] = frente(1), O = objEm((z | 0) * W + (x | 0)); return O && O[1] ? null : { s: 'Jogar', f: () => { const c = (z | 0) * W + (x | 0); if (alt(x, z) < .2) return K.toast('Procure um lugar seco', null, 'nao'); jogo(k, 1e6 + c); } }; }
  if (k === 'balde' || k === 'baldeA') { const [x, z] = frente(1.3), i = (z | 0) * W + (x | 0), ag = alt(x, z) < -.05; if (k === 'balde') return ag ? { s: 'Encher balde', f: () => doce(x, z) ? K.pede({ a: 'balde', m: 'enche' }) : K.toast('Água do mar é salgada. Procure lago, rio ou poço', null, 'nao') } : null; let pl = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (M.S.pl[i + b * W + a]) pl = 1; if (pl) return { s: 'Regar', f: () => K.pede({ a: 'balde', m: 'rega', i }) }; const O = objEm(i); return O && O[1] && O[1].k !== 'fogueira' ? null : { s: 'Beber do balde', f: () => K.pede({ a: 'balde', m: 'bebe' }) }; } return null;
}
export function ageCoisa(pid, a, p) {
  const S = M.S, i = a.i | 0, o = S.obj[i], I = K.inv(pid); if (a.a === 'compra' || a.a === 'poeloja' || a.a === 'tiraloja') return ageLoja(pid, a);
  if (a.a === 'liga') { if (!o || !(PECAS[o.k].en || o.k === 'vela')) return; if (o.k === 'vela' && !o.li && !(I.isqueiro > 0)) return; K.mu('obj', i, { ...o, li: o.k === 'luminaria' ? (o.li === 0 ? 1 : 0) : o.li ? 0 : 1 }); K.todos({ t: 'som', k: 'clique', x: p.x, z: p.z }); return; }
  if (a.a === 'grava') { if (o && o.k === 'mesaSom' && typeof a.st === 'string' && /^[.x0-9|]{10,100}$/.test(a.st)) K.mu('obj', i, { ...o, st: a.st }); return; }
  if (a.a === 'balde') { const som = s => K.avisa(pid, { t: 'toast', ...s }); if (a.m === 'enche') { if (!(I.balde > 0)) return; K.mInv(pid, 'balde', -1); K.mInv(pid, 'baldeA', 1); som({ s: 'Balde cheio', k: 'baldeA', som: 'agua' }); } else if (I.baldeA > 0) { if (a.m === 'rega') { let n = 0; for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const j = i + b * W + c, l = S.pl[j]; if (l && !(l.rg > S.t)) { n++; K.mu('pl', j, { ...l, t: l.t - PECAS[l.k].dur * .22, rg: S.t + 90 }); } } if (!n) return som({ s: 'Já está molhado. Espere um pouco', som: 'nao' }); som({ s: 'Regou ' + n + (n > 1 ? ' plantas' : ' planta') + '. Crescem mais rápido', som: 'agua' }); } else K.avisa(pid, { t: 'en', come: 0, bebe: 45 }); K.mInv(pid, 'baldeA', -1); K.mInv(pid, 'balde', 1); } }
}
/* na mão, balde cheio e balde vazio são o mesmo espaço da barra */
export function trocaBalde() { const e = K.eu; if (!e.barra || K.livre()) return; const I = K.inv(), j = e.barra.findIndex(k => (k === 'balde' && !(I.balde > 0) && I.baldeA > 0) || (k === 'baldeA' && !(I.baldeA > 0) && I.balde > 0)); if (j >= 0) { const n = e.barra[j] === 'balde' ? 'baldeA' : 'balde', q = e.barra.indexOf(n); if (q >= 0) e.barra[q] = null; e.barra[j] = n; } }
