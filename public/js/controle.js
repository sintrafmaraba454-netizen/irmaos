/* Controle de videogame (PS4, Xbox e parecidos) e controle remoto da TV nos menus. */
import { vista } from './cena.js';
import { J, eu, inp } from './jogo.js';
import { ligaSom, som } from './som.js'; import { K as KC, D as DC, marcha, acaoVeiculo } from './carros.js';
const B = { X: 0, O: 1, Q: 2, T: 3, L1: 4, R1: 5, L2: 6, R2: 7, SH: 8, OPT: 9, L3: 10, R3: 11, C: 12, BX: 13, E: 14, D: 15 };
const $ = s => document.querySelector(s), morto = v => { const a = Math.abs(v || 0); return a < .16 ? 0 : Math.sign(v) * (a - .16) / .84; }, lim = (v, a, b) => v < a ? a : v > b ? b : v;
let ant = {}, visto = 0, corre = 0, rep = 0, dir = '', foco = 0, mexeu = 0, painelAnt = null;

// alguns aparelhos entregam o controle de PS4 sem organizar os botões: aqui eles voltam ao padrão
function le(g) {
  const b = i => { const q = g.buttons[i]; return q ? (typeof q === 'object' ? q.pressed || q.value > .35 : q > .35) : false; }, a = i => g.axes[i] || 0, r = { b: [], lx: a(0), ly: a(1), rx: a(2), ry: a(3) };
  if (g.mapping !== 'standard' && /054c|sony|dualshock|wireless controller/i.test(g.id) && g.axes.length > 5) { const m = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11]; for (let i = 0; i < 12; i++) r.b[i] = b(m[i]); r.ry = a(5); const h = g.axes[9]; if (h != null && h < 1.1 && h > -1.1) { const k = Math.round((h + 1) * 3.5); r.b[12] = k === 7 || k < 2; r.b[15] = k > 0 && k < 4; r.b[13] = k > 2 && k < 6; r.b[14] = k > 4 && k < 8; } else if (g.axes.length === 8) { r.b[14] = a(6) < -.5; r.b[15] = a(6) > .5; r.b[12] = a(7) < -.5; r.b[13] = a(7) > .5; } }
  else for (let i = 0; i < 18; i++) r.b[i] = b(i);
  return r;
}
/* ---- menus: um quadro amarelo anda pelos botões ---- */
const lista = () => [...document.querySelectorAll('.painel button, .painel input')].filter(e => e.offsetWidth && !e.classList.contains('fechar'));
function marca(l) { document.querySelectorAll('.foco').forEach(e => e.classList.remove('foco')); foco = lim(foco, 0, l.length - 1); const e = l[foco]; if (e) { e.classList.add('foco'); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
function anda(d) {
  const l = lista(); if (!l.length) return; const o = (l[foco] || l[0]).getBoundingClientRect(), x = o.left + o.width / 2, y = o.top + o.height / 2; let m = -1, md = 1e9;
  l.forEach((e, i) => { if (i === foco) return; const r = e.getBoundingClientRect(), ho = d === 'e' || d === 'd'; let p, q; if (ho) { p = d === 'd' ? r.left - o.right : o.left - r.right; q = Math.max(0, r.top - o.bottom + 2, o.top - r.bottom + 2); if (q > 4) return; } else { p = d === 'b' ? r.top - o.bottom : o.top - r.bottom; q = Math.max(0, r.left - o.right, o.left - r.right) + Math.abs(r.left + r.width / 2 - x) * .15; } if (p < -6) return; const s = p + q * 2; if (s < md) { md = s; m = i; } });
  if (m >= 0) { foco = m; som('clique'); } marca(l);
}
function aperta() { const l = lista(), e = l[foco]; if (!e) return; if (e.tagName === 'INPUT') { e.focus(); return; } e.click(); }
function menu(p, bt, voltar) { // devolve true se há um menu aberto
  if (!p) { painelAnt = null; return false; } const l = lista(); if (p !== painelAnt) { const tit = q => q && q.querySelector('h1,h2') ? q.querySelector('h1,h2').textContent : ''; if (!painelAnt || tit(p) !== tit(painelAnt)) { const c = l.findIndex(e => e.classList.contains('cheia')); foco = p.classList.contains('inicio') && c >= 0 ? c : 0; } const q = l.findIndex(e => e.classList.contains('foca') || (e.classList.contains('esc') && J.jogando)); if (q >= 0) foco = q; painelAnt = p; marca(l); } else if (!document.querySelector('.painel .foco')) marca(l);
  if (!bt) return true; if (bt(B.X)) aperta(); else if (bt(B.O)) voltar(); else if (bt(B.L1) || bt(B.R1)) { const t = [...p.querySelectorAll('.abas .bt')], i = t.findIndex(e => e.classList.contains('on')), n = t[i + (bt(B.R1) ? 1 : -1)]; if (n) n.click(); } return true;
}
/* ---- construção ---- */
const bO = t => [...document.querySelectorAll('#obraB .bt')].find(e => e.textContent.startsWith(t));
function passa(sel, d, fim = 0) { const l = [...document.querySelectorAll(sel)]; if (fim) l.splice(-fim); if (!l.length) return; const i = l.findIndex(e => e.classList.contains('on')), n = (Math.max(0, i) + d + l.length) % l.length; l[n].click(); const v = document.querySelectorAll(sel)[n]; if (v) v.scrollIntoView({ block: 'nearest', inline: 'center' }); }

export function controle(dt, F) {
  let g = null; try { for (const q of navigator.getGamepads ? navigator.getGamepads() : []) if (q && q.connected !== false && q.buttons.length > 7 && (!g || q.timestamp > g.timestamp)) g = q; } catch (e) { }
  const p = $('.painel'); if (!g) { if (visto) { visto = 0; ant = {}; solta(); document.documentElement.classList.remove('ctl'); legenda(''); if (J.jogando && !p) F.pausa(); } else if (mexeu) menu(p); return; }
  const s = le(g), lx = morto(s.lx), ly = morto(s.ly), rx = morto(s.rx), ry = morto(s.ry), usa = s.b.some(Boolean) || lx || ly || rx || ry; if (usa) { visto = Date.now(); if (s.b.some(Boolean)) ligaSom(); } if (!visto) return;
  document.documentElement.classList.toggle('ctl', Date.now() - visto < 120000); const bt = i => s.b[i] && !ant[i], fimT = () => { ant = s.b.slice(); };
  // direção com repetição, para menus e abas
  const nd = s.b[B.C] || (p && ly < -.5) ? 'c' : s.b[B.BX] || (p && ly > .5) ? 'b' : s.b[B.E] || (p && lx < -.5) ? 'e' : s.b[B.D] || (p && lx > .5) ? 'd' : ''; let passo = ''; if (nd !== dir) { dir = nd; rep = .38; passo = nd; } else if (nd && (rep -= dt) <= 0) { rep = .13; passo = nd; }
  if (p && KC.ctl) { solta(); const d = s.b[B.C] || ly < -.5 ? 'c' : s.b[B.BX] || ly > .5 ? 'b' : s.b[B.E] || lx < -.5 ? 'e' : s.b[B.D] || lx > .5 ? 'd' : 0; if (d !== KC.cd || bt(B.X)) KC.ctl(KC.cd = d, bt(B.X)); if (bt(B.O)) F.voltar(); return fimT(); }
  if (p) { solta(); if ((rx || ry) && p.classList.contains('pmapa')) F.cursor(rx, ry, dt); menu(p, bt, F.voltar); if (passo && $('.painel') === p) anda(passo); if (J.jogando && bt(B.OPT)) F.voltar(); return fimT(); } menu(null);
  if (!J.jogando) { legenda(''); return fimT(); } const o = F.obra(), ob = o && o.on;
  if (document.body.classList.contains('dirige')) { // volante: R2 acelera, L2 freia, X faz o serviço do veículo (báscula, braço, engate)
    const cl = k => { const e = document.querySelector('#volante [data-k=' + k + ']'); if (e && !e.classList.contains('some')) e.dispatchEvent(new MouseEvent('mousedown')); }, so = k => { const e = document.querySelector('#volante [data-k=' + k + ']'); if (e) e.dispatchEvent(new MouseEvent('mouseup')); }, ac = acaoVeiculo(), cava = document.body.classList.contains('cava'), car = document.body.classList.contains('carona'); inp.x = lx; inp.y = ly; inp.g = inp.a = inp.j = inp.desce = 0; vista.yaw -= rx * dt * 2.6; vista.pit = lim(vista.pit - ry * dt * 1.8, -1.4, .6);
    legenda(car ? '△ Câmera|○ Sair' : cava ? '✕ ' + (ac ? ac.s : 'Cavar') + '|←→ Analógico gira e estica|R1 Sobe a lança|L1 Desce|□ Voltar a andar|○ Sair' : 'R2 Acelera|L2 Freia e ré' + (ac ? '|✕ ' + ac.s : '') + '|□ Buzina|↑ Farol|△ Câmera|○ Sair');
    if (bt(B.O)) cl('sair'); else if (bt(B.T)) cl('cam'); else if (bt(B.OPT)) F.pausa(); else if (!car) { if (bt(B.X) && ac) ac.f(); else if (cava && bt(B.Q)) cl('cavar'); else if (bt(B.C)) cl('farol'); else if (bt(B.E)) cl('se'); else if (bt(B.D)) cl('sd'); else if (bt(B.BX)) { cl('tampa'); cl('cavar'); } else if (bt(B.L3)) cl('modo'); else if (bt(B.R3)) cl('eng'); if (!cava && bt(B.Q)) cl('buz'); if (ant[B.Q] && !s.b[B.Q]) so('buz'); }
    DC.ac = !cava && s.b[B.R2] ? 1 : 0; DC.fr = !cava && s.b[B.L2] ? 1 : 0; DC.lan = cava ? (s.b[B.R1] ? 1 : s.b[B.L1] ? -1 : 0) : 0; if (cava) { if (bt(B.R2) && ac) ac.f(); } else if (!DC.auto) { if (bt(B.R1)) marcha(1); if (bt(B.L1)) marcha(-1); } return fimT(); }
  if (!ob || !vista.obra) { inp.x = lx; inp.y = ly; const m = Math.hypot(lx, ly); if (bt(B.L3)) corre = 1; if (m < .3) corre = 0; inp.corre = corre; if (vista.fp) { const c = v => v * (.45 + Math.abs(v) * .55); vista.yaw -= c(rx) * dt * 3; vista.pit = lim(vista.pit - c(ry) * dt * 2.1, -1.4, 1.35); } else { vista.cy -= rx * dt * 2.4; vista.p = lim(vista.p + ry * dt * 1.2, .38, 1.4); } }
  const cl = e => e && e.click(); if (ob) { // R2 coloca, L2 tira (segura para ver, solta para tirar), o resto fica no triângulo
    const top = vista.obra; if (top) { inp.x = inp.y = 0; const v = 7 * dt * vista.d / 13; o.cx = lim(o.cx + (lx + rx * .5) * v, eu.x - 26, eu.x + 26); o.cz = lim(o.cz + (ly + ry * .5) * v, eu.z - 26, eu.z + 26); }
    inp.g = inp.a = 0; inp.j = !top && s.b[B.X] ? 1 : 0; inp.desce = !top && eu.voa && s.b[B.O] ? 1 : 0; const voa = eu.voa; if (F.voa !== voa) { F.voa = voa; F.barra(); }
    legenda(o.l2 ? 'L2 Solte para tirar' : (o.ap ? 'R2 ' + (o.a ? 'Tirar' : 'Marcar') + '|L2 Voltar a colocar' : 'R2 Colocar|L2 Tirar|△ Escolher peça|←→ Girar') + '|↓ Ver de ' + (top ? 'frente' : 'cima') + (vista.obra ? '' : voa ? '|✕ Sobe|○ Desce' : '|✕ Pular') + '|□ Sair');
    if (o.l2) { if (!s.b[B.L2]) F.tira(0); } else if (bt(B.R2) || (top && bt(B.X))) cl($('#oK')); else if (bt(B.L2)) { if (o.ap) { o.ap = o.tv = 0; o.a = null; F.barra(); } else F.tira(1); } else if (bt(B.T)) F.pecas(); else if (bt(B.Q) || (bt(B.O) && !eu.voa)) F.sairObra(); else if (bt(B.OPT)) F.pausa(); else if (bt(B.L1)) passa('#obra .peca', -1); else if (bt(B.R1)) passa('#obra .peca', 1); else if (bt(B.D)) cl(bO('Girar')); else if (bt(B.E)) { const g = bO('Girar'), n = g ? (o.k && F.voltas(o.k)) : 0; for (let k = 0; k < n; k++) cl(g); } else if (bt(B.C)) { if (top) cl(bO('Ver')); } else if (bt(B.BX)) cl(bO('Ver')); return fimT(); }
  if (o && o.l2) o.l2 = 0; legenda(''); if (bt(B.R2)) inp.pg = 1; inp.g = s.b[B.R2] ? 1 : 0; if (bt(B.L2)) inp.pa = 1; inp.a = s.b[B.L2] ? 1 : 0; inp.j = s.b[B.X] ? 1 : 0; inp.desce = s.b[B.O] ? 1 : 0;
  if ((passo === 'd' || passo === 'e') && F.girar()) ; else if (bt(B.R1) || passo === 'd') F.escolhe((eu.sel + 1) % 9); else if (bt(B.L1) || passo === 'e') F.escolhe((eu.sel + 8) % 9); else if (bt(B.T)) F.mochila(0); else if (bt(B.Q)) F.entraObra(1); else if (bt(B.OPT)) F.pausa(); else if (bt(B.C)) F.frases(); else if (bt(B.BX)) cl($('#bX')); else if (bt(B.SH) || bt(17)) F.mapa(); else if (F.novo()) F.ajuda(); fimT();
}
// faixa com os botões do que se está fazendo agora
let legA = null; function legenda(t) { if (t === legA) return; legA = t; const c = $('#ctl'); c.textContent = ''; document.body.classList.toggle('leg', !!t); for (const q of t ? t.split('|') : []) { const e = document.createElement('span'), b = document.createElement('b'), k = q.indexOf(' '); b.textContent = q.slice(0, k); e.append(b, q.slice(k + 1)); c.appendChild(e); } }
function solta() { inp.x = inp.y = inp.g = inp.a = inp.j = inp.desce = inp.corre = 0; corre = 0; }
/* setas e OK do controle remoto nos menus. Devolve true quando a tecla já foi usada aqui */
export function controleTecla(e) {
  const k = e.key, s = { ArrowUp: 'c', ArrowDown: 'b', ArrowLeft: 'e', ArrowRight: 'd' }[k], volta = k === "GoBack" || k === "BrowserBack"; if (Date.now() - visto < 1200 && (s || k === 'Enter' || volta)) { e.preventDefault(); return true; } // a TV repete o controle como tecla
  if (!$('.painel') || !(s || k === 'Enter' || volta)) return false; e.preventDefault(); ligaSom(); mexeu = 1; menu($('.painel')); if (s) anda(s); else if (volta) { const x = $('.painel .fechar'); if (x) x.click(); } else aperta(); return true;
}
