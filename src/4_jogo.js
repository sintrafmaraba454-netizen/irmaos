/* ===== 4. JOGO: regras, bichos, construção, veículos e desenho da tela =====
   Um aparelho da sala é o "dono" do mundo: ele confere as ações e avisa os outros. Se ele sair, outro assume. */
K.vazio = {};
let S = null, dono = false, donoId = null, rev = 0, D = {}, sala = '', quadro = 0, jogando = false, donoVisto = 0;
let bichos = {}, dano = {}, efeitos = [];
const outros = {}; // outros jogadores
const MISSOES = [
  ['madeira', 10, 'Corte árvores e junte 10 madeiras', 20], ['b_fogueira', 1, 'Monte uma fogueira (botão Construir)', 15], ['peixe', 3, 'Pesque 3 peixes na beira do rio', 25], ['venda', 1, 'Venda algo para Dona Raimunda, na orla', 20],
  ['b_arapuca', 1, 'Monte uma arapuca perto das árvores', 15], ['ave', 1, 'Pegue um passarinho na arapuca', 30], ['bio', 1, 'Leve um bicho para a bióloga Bia', 40], ['b_canoa', 1, 'Construa uma canoa na beira do rio', 30], ['praia', 1, 'Chegue de barco na Praia do Tucunaré', 50],
  ['b_galinheiro', 1, 'Construa um galinheiro', 40], ['botou', 1, 'Pegue uma galinha e leve ao galinheiro', 20], ['ovo', 5, 'Junte 5 ovos', 30], ['b_casa', 1, 'Construa uma casa', 60], ['ferro', 6, 'Tire 6 ferros na serra', 50], ['b_viveiro', 1, 'Construa um viveiro', 50],
  ['c_moto', 1, 'Compre uma moto na Oficina do Tião', 60], ['b_rabeta', 1, 'Construa uma rabeta', 80], ['b_palafita', 1, 'Construa uma casa ribeirinha', 150]
];
const FRASES = ['Vem cá!', 'Bora pescar!', 'Olha isso!', 'Me espera!', 'Égua, mano!', 'Valeu!', 'Cuidado!', 'Partiu!'];
function novoMundo() { return { v: 1, t: 0, inv: { grana: 20, milho: 3, mandioca: 2 }, mods: {}, veh: JSON.parse(JSON.stringify(VEIC0)), nid: 10, c: {}, q: 0, alb: {} }; }
const hora = () => (S.t / 20 + 7) % 24;
const eu = { id: '', n: 'Jogador', o: { b: 0, p: 2, h: 0, e: 0, c: 0, k: 7, t: 1, f: 0 }, x: INICIO.x, y: INICIO.y, d: 0, an: 0, en: 100, st: 0, sta: 0, mv: 0 };

/* ---- alterações do mundo (só o dono muda; os outros recebem) ---- */
function poeMod(i, v) { i = +i; if (!(i >= 0 && i < N)) return; const a = objEm(i); if (a) marca(i, a, 0); if (v === 0) delete S.mods[i]; else S.mods[i] = v; const b = objEm(i); if (b && K[b.k]) marca(i, b, i + 1); }
function mMod(i, v) { poeMod(i, v); (D.mods = D.mods || {})[i] = v; }
function mInv(k, n) { S.inv[k] = Math.max(0, (S.inv[k] || 0) + n); (D.inv = D.inv || {})[k] = S.inv[k]; }
function mVeh(id, v) { S.veh[id] = v; (D.veh = D.veh || {})[id] = v; }
function conta(k, n) { S.c[k] = (S.c[k] || 0) + n; (D.c = D.c || {})[k] = S.c[k]; while (S.q < MISSOES.length && (S.c[MISSOES[S.q][0]] || 0) >= MISSOES[S.q][1]) { const m = MISSOES[S.q]; S.q++; D.q = S.q; mInv('grana', m[3]); todos({ t: 'toast', s: 'Missão cumprida! +' + m[3] + ' reais', k: 'grana', som: 'missao' }); } }
function album(k) { if (!S.alb[k]) todos({ t: 'toast', s: 'Novo no álbum: ' + ITENS[k] + '!', k: k, som: 'missao' }); S.alb[k] = (S.alb[k] || 0) + 1; (D.alb = D.alb || {})[k] = S.alb[k]; }
function descarrega() { for (const k in D) { rev++; Rede.send({ t: 'df', r: rev, d: D }); D = {}; break; } }
function aplica(d) { if (d.mods) for (const i in d.mods) poeMod(i, d.mods[i]);['inv', 'veh', 'c', 'alb'].forEach(k => { if (d[k]) Object.assign(S[k], d[k]); }); if (d.q != null) S.q = d.q; }
function todos(m) { Rede.send(m); recebeAviso(m); }
function avisa(pid, m) { if (pid === eu.id) recebeAviso(m); else Rede.send(m, pid); }
const tem = c => Object.keys(c).every(k => (S.inv[k] || 0) >= c[k]);
function gasta(c) { Object.keys(c).forEach(k => mInv(k, -c[k])); }
function ganha(pid, d) { Object.keys(d).forEach((k, j) => { mInv(k, d[k]); conta(k, d[k]); avisa(pid, { t: 'toast', s: '+' + d[k] + ' ' + ITENS[k], k: k, som: j ? '' : 'pega' }); }); }

function pede(a) { if (!S) return; if (dono) { age(eu.id, a); descarrega(); } else Rede.send({ t: 'act', a: a }, donoId); }
function jog(pid) { return pid === eu.id ? eu : outros[pid]; }
function age(pid, a) { // o dono do mundo resolve cada ação
  const p = jog(pid); if (!p || !a) return; const i = a.i | 0, o = i >= 0 && i < N ? objEm(i) : null, q = o && K[o.k]; const ruim = s => avisa(pid, { t: 'toast', s: s, som: 'nao' });
  if (a.a === 'bate') {
    if (!q || !q.hp || (o.vz && o.vz > S.t)) return; dano[i] = (dano[i] || 0) + 1; todos({ t: 'fx', f: q.min ? 'faisca' : 'folha', i: i });
    if (dano[i] >= q.hp) { delete dano[i]; ganha(pid, q.d); if (o.k === 'acai') mMod(i, { k: 'acai', vz: S.t + 240 }); else mMod(i, { k: q.arv ? 'toco' : q.min ? 'cascalho' : 'vazio', r: S.t + (q.arv ? 600 : q.min ? 500 : 300) }); if (q.arv) todos({ t: 'fx', f: 'cai', i: i }); }
  } else if (a.a === 'poe') {
    const k = K[a.k]; if (!k || !k.c || !tem(k.c)) return ruim('Faltam materiais'); if (!livrePara(a.k, a.x | 0, a.y | 0)) return ruim('Não cabe aqui'); gasta(k.c);
    if (k.barco) { mVeh('v' + (S.nid++), { k: a.k, c: 0, x: a.x + .5, y: a.y + .5, d: 1 }); }
    else { const n = { k: a.k, u: 1 }; if (k.hor) n.t = S.t; if (a.k === 'galinheiro') { n.n = 0; n.t = S.t; } if (a.k === 'viveiro') n.b = []; if (k.arm) { const isca = a.k === 'arapuca' ? 'milho' : 'mandioca'; if (S.inv[isca] > 0) { mInv(isca, -1); n.s = 1; } else { n.s = 0; ruim('Montada, mas sem isca. Falta ' + isca + '.'); } } mMod((a.y | 0) * W + (a.x | 0), n); }
    conta('b_' + a.k, 1); if (k.casa) conta('b_casa', 1); todos({ t: 'fx', f: 'poe', i: (a.y | 0) * W + (a.x | 0) });
  } else if (a.a === 'tira') { if (!o || !o.u) return ruim('Só dá para desmanchar o que vocês construíram'); const c = q.c; Object.keys(c).forEach(k => mInv(k, Math.ceil(c[k] / 2))); if (o.n) mInv('galinha', o.n); (o.b || []).forEach(b => mInv(b, 1)); mMod(i, base[i] ? { k: 'vazio', r: S.t + 600 } : 0); todos({ t: 'fx', f: 'poe', i: i }); }
  else if (a.a === 'usa') {
    if (!q) return;
    if (q.arm) { const isca = o.k === 'arapuca' ? 'milho' : 'mandioca'; if (o.s === 2) { mInv(o.b, 1); conta(BICHOS[o.b].av ? 'ave' : 'caca', 1); album(o.b); avisa(pid, { t: 'toast', s: 'Você pegou: ' + ITENS[o.b], k: o.b, som: 'pega' }); const n = Object.assign({}, o, { s: 0 }); delete n.b; if (S.inv[isca] > 0) { mInv(isca, -1); n.s = 1; } mMod(i, n); } else if (!o.s) { if (!(S.inv[isca] > 0)) return ruim('Precisa de ' + isca + ' para a isca'); mInv(isca, -1); mMod(i, Object.assign({}, o, { s: 1 })); avisa(pid, { t: 'toast', s: 'Isca colocada', k: isca, som: 'pega' }); } }
    else if (q.hor) { if (S.t - o.t < 150) return ruim('Ainda está crescendo'); const g = {}; g[q.hor] = 5; ganha(pid, g); mMod(i, Object.assign({}, o, { t: S.t })); }
    else if (o.k === 'galinheiro') { const nv = Math.floor(clamp((S.t - o.t) / 60, 0, 3) * (o.n || 0)); if (S.inv.galinha > 0 && (o.n || 0) < 6) { const n = Math.min(S.inv.galinha, 6 - (o.n || 0)); mInv('galinha', -n); conta('botou', n); if (nv) ganha(pid, { ovo: nv }); mMod(i, Object.assign({}, o, { n: (o.n || 0) + n, t: S.t })); avisa(pid, { t: 'toast', s: 'Galinha no galinheiro!', k: 'galinha', som: 'galinha' }); } else if (nv) { ganha(pid, { ovo: nv }); mMod(i, Object.assign({}, o, { t: S.t })); } else ruim(o.n ? 'Ainda não tem ovo. Volte daqui a pouco.' : 'Vazio. Pegue uma galinha solta ou compre na fazenda.'); }
    else if (o.k === 'viveiro') { const b = (o.b || []).slice(), av = Object.keys(BICHOS).filter(k => BICHOS[k].av && S.inv[k] > 0); if (av.length && b.length < 6) { b.push(av[0]); mInv(av[0], -1); avisa(pid, { t: 'toast', s: ITENS[av[0]] + ' no viveiro', k: av[0], som: 'ave' }); } else if (b.length) { const s = b.shift(); avisa(pid, { t: 'toast', s: 'Você soltou: ' + ITENS[s], k: s, som: 'ave' }); novoBicho(s, i % W + 1, Math.floor(i / W) + 1.5, 1); } else return ruim('Nenhum passarinho para colocar'); mMod(i, Object.assign({}, o, { b: b })); }
  } else if (a.a === 'monta') { const v = S.veh[a.v]; if (!v || veicDe(pid)) return; if (!v.by) mVeh(a.v, Object.assign({}, v, { by: pid })); else if (!v.by2 && v.by !== pid) mVeh(a.v, Object.assign({}, v, { by2: pid })); }
  else if (a.a === 'desce') soltaVeic(pid, +a.x, +a.y, a.d | 0);
  else if (a.a === 'pega') { const b = bichos[a.b]; if (b && BICHOS[b.k].mao) { delete bichos[a.b]; mInv(b.k, 1); album(b.k); avisa(pid, { t: 'toast', s: 'Pegou uma ' + ITENS[b.k] + '!', k: b.k, som: 'galinha' }); } }
  else if (a.a === 'peixe' && PEIXES[a.k]) { mInv(a.k, 1); conta('peixe', 1); album(a.k); avisa(pid, { t: 'toast', s: 'Pescou: ' + ITENS[a.k], k: a.k, som: 'missao' }); }
  else if (a.a === 'troca') { const n = NPC[a.n | 0], t = n && n.op && n.op[a.o | 0]; if (!t) return; if (!tem(t[1])) return ruim('Dinheiro insuficiente'); gasta(t[1]); if (t[2].V) { const c = Math.floor(Math.random() * (t[2].V === 'moto' ? 3 : 2)); mVeh('v' + (S.nid++), { k: t[2].V, c: c, x: n.x - 1.5 + Math.random() * 3, y: n.y + 1.7, d: 1 }); conta('c_' + t[2].V, 1); avisa(pid, { t: 'toast', s: 'Está ali na frente da oficina!', k: 'grana', som: 'missao' }); } else Object.keys(t[2]).forEach(k => { mInv(k, t[2][k]); avisa(pid, { t: 'toast', s: '+' + t[2][k] + ' ' + ITENS[k], k: k, som: 'pega' }); }); }
  else if (a.a === 'vende') { const n = NPC[a.n | 0]; if (!n || !vendaveis(n).includes(a.k)) return; const q0 = Math.min(S.inv[a.k] || 0, a.q === 1 ? 1 : 9999); if (!q0) return; mInv(a.k, -q0); mInv('grana', q0 * PRECO[a.k]); conta('venda', 1); avisa(pid, { t: 'toast', s: '+' + q0 * PRECO[a.k] + ' reais', k: 'grana', som: 'grana' }); }
  else if (a.a === 'bio') { const l = Object.keys(BICHOS).filter(k => BICHOS[k].r && S.inv[k] > 0); if (!l.length) return ruim('Vocês não têm bicho para entregar'); let g = 0, n = 0; l.forEach(k => { g += BICHOS[k].r * S.inv[k]; n += S.inv[k]; mInv(k, -S.inv[k]); }); mInv('grana', g); conta('bio', n); avisa(pid, { t: 'toast', s: 'Bia soltou ' + n + (n > 1 ? ' bichos' : ' bicho') + ' na mata. +' + g + ' reais', k: 'grana', som: 'grana' }); }
  else if (a.a === 'come') { if (!COMIDA[a.k] || !(S.inv[a.k] > 0)) return; mInv(a.k, -1); avisa(pid, { t: 'en', v: COMIDA[a.k], s: 'Que delícia! +' + COMIDA[a.k] + ' de energia', k: a.k }); }
  else if (a.a === 'dorme') { const h = hora(); if (h > 6 && h < 18) { avisa(pid, { t: 'en', v: 100, s: 'Você descansou', k: 'ovo' }); return; } S.t += ((24 + 6.5 - h) % 24) * 20; D.T = S.t; todos({ t: 'en', v: 100, s: 'Bom dia, Marabá!', k: 'ovo' }); batida(); }
  else if (a.a === 'praia') { if (!S.c.praia) conta('praia', 1); }
}
function vendaveis(n) { if (!n.vende) return []; const r = []; n.vende.forEach(k => { if (k === 'peixe') Object.keys(PEIXES).forEach(p => r.push(p)); else r.push(k); }); return r; }
function veicDe(pid) { if (S) for (const k in S.veh) { const v = S.veh[k]; if (v && (v.by === pid || v.by2 === pid)) return k; } return null; }
function soltaVeic(pid, x, y, d) { const k = veicDe(pid); if (!k) return; const v = Object.assign({}, S.veh[k]); if (v.by === pid) { if (isFinite(x) && isFinite(y)) { v.x = x; v.y = y; v.d = d; } v.by = v.by2 = null; } else v.by2 = null; mVeh(k, v); }

/* ---- bichos (simulados pelo dono) ---- */
let bid = 1;
function novoBicho(k, x, y, voa) { const b = { id: bid++, k: k, x: x, y: y, tx: x, ty: y, w: Math.random() * 3, d: 1, f: 0 }; if (voa) { b.f = 1; b.tx = x + (Math.random() - .5) * 16; b.ty = y - 6 - Math.random() * 6; } bichos[b.id] = b; return b; }
function podeBicho(k, x, y) { const tx = Math.floor(x), ty = Math.floor(y); if (tx < 2 || ty < 2 || tx > W - 3 || ty > H - 3) return false; const i = ty * W + tx; if (BICHOS[k].agua) return !!agua[i] && gS[(ty * 2 + 1) * GW + tx * 2 + 1] > -3.2; return !solido(tx, ty) && !ponte[i]; }
function escolheBicho(x, y) {
  const i = Math.floor(y) * W + Math.floor(x), s = gS[(Math.floor(y) * 2 + 1) * GW + Math.floor(x) * 2 + 1], v = gV[(Math.floor(y) * 2 + 1) * GW + Math.floor(x) * 2 + 1], r = Math.random(), noite = hora() > 18.5 || hora() < 5; if (agua[i]) return r < .12 && s > -3 ? 'jacare' : null;
  const cidade = x > 54 && x < 121 && y > 50 && y < 90 || x > 5 && x < 33 && y > 49 && y < 66, faz = x > 129 && x < 151 && y > 86 && y < 102; if (faz) return r < .6 ? 'boi' : 'galinha'; if (cidade && r < .3) return r < .17 ? 'galinha' : 'cachorro'; if (s < 3 && r < .3 && !cidade) return 'capivara'; if (noite && r < .6) return Math.random() < .5 ? 'tatu' : 'cutia'; if (!cidade && r < .22) return 'cutia'; if (!cidade && r < .3) return 'tatu'; if (v > .55 && r < .33) return 'preguica';
  const a = ['bemtevi', 'sabia', 'bemtevi', 'sabia', 'curio', 'pipira', 'curio', 'pipira', 'tucano', 'arara']; return a[Math.floor(Math.random() * (v > .45 && !cidade ? 10 : 8))];
}
let tSpawn = 0, tEnv = 0, tCresce = 0, tArm = 0;
function simula(dt) {
  const js = [eu].concat(Object.keys(outros).map(k => outros[k]).filter(o => o.x != null)); tSpawn -= dt; tEnv -= dt; tCresce -= dt; tArm -= dt;
  if (tSpawn <= 0) { tSpawn = .4; js.forEach(p => { let n = 0; for (const k in bichos) if (Math.abs(bichos[k].x - p.x) + Math.abs(bichos[k].y - p.y) < 26) n++; if (n < 20) { const an = Math.random() * 6.28, r = 13 + Math.random() * 9, x = p.x + Math.cos(an) * r, y = p.y + Math.sin(an) * r * .8; if (x > 2 && y > 2 && x < W - 2 && y < H - 2) { const k = escolheBicho(x, y); if (k && podeBicho(k, x, y)) novoBicho(k, x, y); } } }); for (const k in bichos) { const b = bichos[k]; if (js.every(p => Math.abs(b.x - p.x) + Math.abs(b.y - p.y) > 38)) delete bichos[k]; } }
  const armadas = []; if (tArm <= 0) { tArm = 1.2; for (const i in S.mods) { const o = S.mods[i]; if (o && K[o.k] && K[o.k].arm && o.s === 1) armadas.push([+i % W + .5, Math.floor(+i / W) + .6, +i, o]); } }
  for (const id in bichos) {
    const b = bichos[id], B = BICHOS[b.k]; b.w -= dt;
    let perto = null, pd = 99; js.forEach(p => { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < pd) { pd = d; perto = p; } });
    if (B.av && pd < 2.3 && !b.f && perto.mv) { b.f = 1; b.lure = null; const a = Math.atan2(b.y - perto.y, b.x - perto.x) + (Math.random() - .5); b.tx = clamp(b.x + Math.cos(a) * 9, 2, W - 2); b.ty = clamp(b.y + Math.sin(a) * 7, 2, H - 2); if (Math.random() < .5) avisa(perto.id, { t: 'fx', f: 'ave', i: 0 }); }
    if (B.medo && pd < 2.6 && perto.mv) { const a = Math.atan2(b.y - perto.y, b.x - perto.x); b.tx = b.x + Math.cos(a) * 5; b.ty = b.y + Math.sin(a) * 5; b.w = 2; b.lure = null; }
    if (b.k === 'jacare' && perto) { b.cd = (b.cd || 0) - dt; if (pd < 5 && b.cd <= 0) { b.tx = perto.x; b.ty = perto.y; b.w = 1; if (pd < 1.35 && !veicDe(perto.id)) { b.cd = 6; b.w = 0; avisa(perto.id, { t: 'mord', x: b.x, y: b.y }); } } }
    if (b.k === 'cachorro' && pd < 5 && pd > 1.6) { b.tx = perto.x + .8; b.ty = perto.y + .5; b.w = 1; }
    if (!b.f) armadas.forEach(a => { if (b.lure || a[3].b) return; const q = a[3].k === 'arapuca' ? B.av : B.medo || b.k === 'capivara', d = Math.hypot(a[0] - b.x, a[1] - b.y); if (q && d < 9 && pd > 2.2 && Math.random() < .22) { b.lure = a[2]; b.tx = a[0]; b.ty = a[1]; b.w = 12; } });
    if (b.w <= 0 && !b.f) { b.w = 2 + Math.random() * 5; b.lure = null; const r = B.av ? 2 : 3.5; b.tx = b.x + (Math.random() - .5) * r * 2; b.ty = b.y + (Math.random() - .5) * r * 2; if (B.av && Math.random() < .12) { b.f = 1; b.tx = b.x + (Math.random() - .5) * 14; b.ty = b.y + (Math.random() - .5) * 10; } }
    const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy); b.m = 0;
    if (d > .12) { const v = (b.f ? B.v : B.av ? 1.3 : B.v) * dt, nx = b.x + dx / d * Math.min(v, d), ny = b.y + dy / d * Math.min(v, d); if (b.f || b.lure || podeBicho(b.k, nx, ny)) { b.x = nx; b.y = ny; b.m = 1; if (Math.abs(dx) > .1) b.d = dx > 0 ? 1 : -1; } else { b.tx = b.x; b.ty = b.y; b.w = Math.min(b.w, .6); } }
    else if (b.f) { if (podeBicho(b.k, b.x, b.y)) b.f = 0; else { b.tx = b.x + (Math.random() - .5) * 14; b.ty = b.y + (Math.random() - .5) * 10; } }
    else if (b.lure) { const o = S.mods[b.lure]; if (o && o.s === 1) { mMod(b.lure, Object.assign({}, o, { s: 2, b: b.k })); todos({ t: 'toast', s: 'A armadilha pegou alguma coisa!', k: b.k, som: 'trap' }); delete bichos[id]; } b.lure = null; }
  }
  if (tCresce <= 0) { tCresce = 5; for (const i in S.mods) { const o = S.mods[i]; if (o && o.r && o.r < S.t) { if (js.every(p => Math.abs(p.x - i % W) + Math.abs(p.y - Math.floor(i / W)) > 3)) mMod(+i, 0); } } }
  descarrega();
  if (tEnv <= 0) { tEnv = .22; if (Object.keys(outros).length) { const l = []; for (const k in bichos) { const b = bichos[k]; if (Object.keys(outros).some(q => outros[q].x != null && Math.abs(outros[q].x - b.x) + Math.abs(outros[q].y - b.y) < 30)) l.push([b.id, b.k, Math.round(b.x * 20) / 20, Math.round(b.y * 20) / 20, b.d, b.f, b.m]); } Rede.send({ t: 'bx', l: l }); } }
}
function recebeBichos(l) { const v = {}; l.forEach(a => { v[a[0]] = 1; let b = bichos[a[0]]; if (!b || b.k !== a[1]) { if (!BICHOS[a[1]]) return; b = bichos[a[0]] = { id: a[0], k: a[1], x: a[2], y: a[3] }; } b.tx = a[2]; b.ty = a[3]; b.d = a[4]; b.f = a[5]; b.m = a[6]; }); for (const k in bichos) if (!v[k]) delete bichos[k]; }

/* ---- mensagens entre aparelhos ---- */
let tBat = 0; function batida() { Rede.send({ t: 'hb', T: S.t, r: rev }); }
function oi(q, to) { Rede.send({ t: 'hi', n: eu.n, o: eu.o, dv: DISP, q: q ? 1 : 0, T: S ? S.t : -1, h: dono ? 1 : 0 }, to); }
function viraDono() { dono = true; donoId = eu.id; bichos = {}; for (const k in S.veh) { const v = S.veh[k]; if (v) { if (v.by && v.by !== eu.id && !outros[v.by]) v.by = v.by2 = null; if (v.by2 && v.by2 !== eu.id && !outros[v.by2]) v.by2 = null; } } batida(); }
function mensagem(m, de) {
  if (m.t === 'pad') { padRemoto(m); return; }
  if (m.t === 'hi') { if (m.pad) { if (m.q && jogando) oi(0, de); return; } const novo = !outros[de]; const o = outros[de] = outros[de] || { id: de, an: 0, d: 0 }; o.n = String(m.n || '?').slice(0, 14); o.o = limpaVisual(m.o); o.dv = m.dv; if (m.q) oi(0, de); if (dono && m.q) { Rede.send({ t: 'st', S: S, r: rev }, de); } if (novo && jogando) { toast(o.n + ' entrou na sala', null, 'missao'); enviaPos(1); } return; }
  if (m.t === 'tchau') { const o = outros[de]; if (o) { if (jogando) toast(o.n + ' saiu'); if (dono && S) { soltaVeic(de, o.tx, o.ty, o.d); descarrega(); } delete outros[de]; } if (de === donoId && !dono && S && jogando) donoVisto = Math.min(donoVisto, Date.now() - 5500); return; }
  if (m.t === 'st') { if (dono || !m.S || m.S.v !== 1) return; S = m.S; rev = m.r; donoId = de; donoVisto = Date.now(); bichos = {}; refazOcc(); if (!jogando) comeca(); return; }
  if (!S || !jogando) return;
  if (m.t === 'hb') { if (dono) { if (m.T > S.t + .5 || (Math.abs(m.T - S.t) <= .5 && de < eu.id)) { dono = false; donoId = de; Rede.send({ t: 'rq' }, de); } else batida(); } else { donoVisto = Date.now(); donoId = de; if (Math.abs(m.T - S.t) > 1.5) S.t = m.T; else S.t += (m.T - S.t) * .2; if (m.r !== rev) { if (++desinc > 1) { desinc = 0; Rede.send({ t: 'rq' }, de); } } else desinc = 0; } return; }
  if (m.t === 'rq') { if (dono) Rede.send({ t: 'st', S: S, r: rev }, de); return; }
  if (m.t === 'act') { if (dono) { age(de, m.a); descarrega(); } return; }
  if (m.t === 'df') { if (dono) return; if (m.r === rev + 1) { rev = m.r; aplica(m.d); } else if (m.r > rev) Rede.send({ t: 'rq' }, de); return; }
  if (m.t === 'bx') { if (!dono) recebeBichos(m.l); return; }
  if (m.t === 'p') { const o = outros[de]; if (!o) { oi(1, de); return; } if (m.q < (o.q || 0) && o.q - m.q < 1000) return; o.q = m.q; o.tx = m.x; o.ty = m.y; if (o.x == null || Math.hypot(o.x - m.x, o.y - m.y) > 6) { o.x = m.x; o.y = m.y; } o.d = m.d & 3; o.mv = m.m; o.st = m.s; o.bo = m.b; return; }
  if (m.t === 'fala') { const o = outros[de]; if (o) { o.fala = FRASES[m.i] || ''; o.falaT = 4; som('fala'); } return; }
  recebeAviso(m);
}
let desinc = 0;
function limpaVisual(o) { const l = { b: 2, p: PELES.length, h: CABELOS.length, e: ESTILOS.length, c: ROUPAS.length, k: ROUPAS.length, t: CHAPEUS.length, f: 2 }, r = {}; for (const k in l) r[k] = o ? clamp(o[k] | 0, 0, l[k] - 1) : 0; return r; }
function recebeAviso(m) {
  if (m.t === 'toast') toast(m.s, m.k, m.som);
  else if (m.t === 'en') { eu.en = clamp(eu.en + m.v, 0, 100); toast(m.s, m.k, 'come'); }
  else if (m.t === 'mord') { eu.en = Math.max(0, eu.en - 30); pescando = null; toast('Jacaré! Sai da beira!', 'jacare', 'mord'); const a = Math.atan2(eu.y - m.y, eu.x - m.x); for (let r = 2.5; r > 0; r -= .5) { const nx = eu.x + Math.cos(a) * r, ny = eu.y + Math.sin(a) * r; if (!colide(nx, ny)) { eu.x = nx; eu.y = ny; break; } } treme = .4; }
  else if (m.t === 'fx') fx(m);
}
function fx(m) { if (m.f === 'ave') { som('ave'); return; } const x = m.i % W + .5, y = Math.floor(m.i / W) + .5; if (Math.abs(x - eu.x) + Math.abs(y - eu.y) > 22) return; const n = m.f === 'cai' ? 22 : 7; for (let k = 0; k < n; k++) efeitos.push({ x: x, y: y - (m.f === 'faisca' ? .4 : m.f === 'poe' ? 0 : 1.3), vx: (Math.random() - .5) * 4, vy: -Math.random() * 3 - 1, t: .6, c: m.f === 'faisca' ? ['#d8d8e0', '#8d8f94', '#ffe27a'][k % 3] : m.f === 'poe' ? '#e0c08a' : VERDE[1 + k % 4] }); som(m.f); if (m.f !== 'poe') sacode[m.i] = .25; }
const sacode = {}; let treme = 0;
let tPos = 0, ultPos = '', nPos = 0;
function enviaPos(ja) { const bo = pescando ? [Math.round(pescando.x * 10) / 10, Math.round(pescando.y * 10) / 10, pescando.s > 0 ? 1 : 0] : 0, s = [eu.x.toFixed(2), eu.y.toFixed(2), eu.d, eu.mv ? 1 : 0, eu.st, bo].join(); if (!ja && s === ultPos && tPos < 1) return; ultPos = s; tPos = 0; Rede.send({ t: 'p', q: ++nPos, x: +eu.x.toFixed(2), y: +eu.y.toFixed(2), d: eu.d, m: eu.mv ? 1 : 0, s: eu.st, b: bo }); }

/* ---- jogador ---- */
let folga = 0, pescando = null, pondo = null, acao = null;
function colide(x, y, barco) { const r = barco ? .45 : .27; return solido(Math.floor(x - r), Math.floor(y - r * .7), barco) || solido(Math.floor(x + r), Math.floor(y - r * .7), barco) || solido(Math.floor(x - r), Math.floor(y + r * .7), barco) || solido(Math.floor(x + r), Math.floor(y + r * .7), barco); }
const VX = [0, 1, 0, -1], VY = [1, 0, -1, 0];
function anda(dt) {
  const vid = veicDe(eu.id), v = vid && S.veh[vid]; eu.v = v; eu.mv = 0;
  if (v && v.by2 === eu.id) { const m = outros[v.by]; if (m && m.x != null) { eu.x = m.x; eu.y = m.y; eu.d = m.d; eu.mv = m.mv; } return; }
  let ix = inp.x, iy = inp.y; if (menuAberto() || (eu.st === 2 && eu.sta > 0)) ix = iy = 0; let m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; m = 1; } if (m < .22) { eu.en = Math.min(100, eu.en + dt * 1.2); return; }
  if (pescando) pescando = null;
  const barco = v && K[v.k] && K[v.k].barco; let vel = 3.7; if (v) { vel = { bike: 7.5, moto: 11.5, canoa: 4.6, rabeta: 9 }[v.k]; if (!barco && !via[Math.floor(eu.y) * W + Math.floor(eu.x)]) vel *= .72; } else if (inp.run && eu.en > 2) { vel = 5.8; eu.en -= dt * 3.2; }
  vel *= clamp(m * 1.15, .4, 1); eu.ve = eu.ve || 0; if (v) { eu.ve += (vel - eu.ve) * Math.min(1, dt * 3.5); vel = eu.ve; }
  eu.d = Math.abs(ix) > Math.abs(iy) * .9 ? (ix > 0 ? 1 : 3) : (iy > 0 ? 0 : 2); eu.mv = 1; const preso = colide(eu.x, eu.y, barco), n = Math.ceil(vel * dt / .2), sx = ix / m * vel * dt / n, sy = iy / m * vel * dt / n;
  for (let k = 0; k < n; k++) { let ok = 0; if (preso || !colide(eu.x + sx, eu.y, barco)) { eu.x += sx; ok = 1; } if (preso || !colide(eu.x, eu.y + sy, barco)) { eu.y += sy; ok = 1; } if (!ok || (Math.abs(sx) < .01 && !ok)) eu.ve = 1; if (!preso && Math.abs(sx) > Math.abs(sy) * 3 && colide(eu.x + sx, eu.y, barco)) { if (!colide(eu.x + sx, eu.y - .4, barco)) eu.y -= .05; else if (!colide(eu.x + sx, eu.y + .4, barco)) eu.y += .05; } else if (!preso && Math.abs(sy) > Math.abs(sx) * 3 && colide(eu.x, eu.y + sy, barco)) { if (!colide(eu.x - .4, eu.y + sy, barco)) eu.x -= .05; else if (!colide(eu.x + .4, eu.y + sy, barco)) eu.x += .05; } }
  eu.x = clamp(eu.x, 1.3, W - 1.3); eu.y = clamp(eu.y, 1.3, H - 1.3); eu.an += dt * vel * 1.9;
}
function trem() { const p = S.t % 200; return { y: 150 - p * 7, on: p < 50 }; } // locomotiva em y, vagões atrás (abaixo)
function empurraTrem() { const t = trem(); if (t.on && Math.abs(eu.x - TRILHO) < 1 && eu.y > t.y - 2 && eu.y < t.y + 27) { eu.x = TRILHO + (eu.x < TRILHO ? -1.5 : 1.5); treme = .3; som('mord'); } }
function aguaNaFrente() { const fx = VX[eu.d], fy = VY[eu.d]; for (const r of [1.2, 1.9, 2.6]) { const x = Math.floor(eu.x + fx * r), y = Math.floor(eu.y + fy * r); if (x > 0 && y > 0 && x < W && y < H && agua[y * W + x] && !ponte[y * W + x]) return [x + .5, y + .5]; } return null; }
function achaAcao() {
  if (!S || menuAberto()) return null;
  if (pondo) { const ok = pondo.k === 'tira' ? pondo.ok : pondo.ok; return { s: pondo.k === 'tira' ? 'Desmanchar' : 'Colocar aqui', f: () => { if (!ok) { som('nao'); return; } if (pondo.k === 'tira') pede({ a: 'tira', i: pondo.i }); else { pede({ a: 'poe', k: pondo.k, x: pondo.x, y: pondo.y }); if (pondo.k !== 'cerca' || !tem(K.cerca.c)) pondo = null; } } }; }
  if (pescando) return { s: pescando.s === 2 ? 'Puxa! Puxa!' : pescando.s === 1 ? 'PUXA!' : 'Recolher', f: puxa };
  if (eu.v) { if (K[eu.v.k] && K[eu.v.k].barco && eu.v.by === eu.id && !eu.mv) { const a = aguaNaFrente(); if (a) return { s: 'Pescar', f: () => lanca(a) }; } return null; }
  const fx = eu.x + VX[eu.d] * .7, fy = eu.y + VY[eu.d] * .7;
  for (const n of NPC) { const p = npcPos(n, S.t); if (Math.hypot(p.x - fx, p.y - fy) < 1.25) return { s: 'Falar com ' + n.n, f: () => abreNpc(n) }; }
  for (const k in bichos) { const b = bichos[k]; if (BICHOS[b.k].mao && Math.hypot(b.x - fx, b.y - fy) < 1.2) return { s: 'Pegar galinha', f: () => pede({ a: 'pega', b: b.id }) }; if (b.k === 'cachorro' && Math.hypot(b.x - fx, b.y - fy) < .9) return { s: 'Fazer carinho', f: () => { eu.fala = 'Bom garoto!'; eu.falaT = 2; som('cao'); } }; }
  let mv = null, md = 1.5; for (const k in S.veh) { const v = S.veh[k]; if (!v || (v.by && v.by2)) continue; let x = v.x, y = v.y; if (v.by) { const o = outros[v.by]; if (!o || o.x == null) continue; x = o.x; y = o.y; } const d = Math.hypot(x - fx, y - fy) - (K[v.k] ? .9 : 0); if (d < md) { md = d; mv = k; } } if (mv) { const v = S.veh[mv]; return { s: v.by ? 'Ir de carona' : { bike: 'Subir na bicicleta', moto: 'Subir na moto', canoa: 'Entrar na canoa', rabeta: 'Entrar na rabeta' }[v.k], f: () => { pede({ a: 'monta', v: mv }); eu.ve = 0; if (!v.by) { eu.x = v.x; eu.y = v.y; } som(v.k === 'moto' || v.k === 'rabeta' ? 'motor' : 'pega'); } }; }
  const cand = [[fx, fy], [eu.x + VX[eu.d] * 1.2, eu.y + VY[eu.d] * 1.2], [eu.x, eu.y]];
  for (const c of cand) {
    const i = Math.floor(c[1]) * W + Math.floor(c[0]); if (!occ[i]) continue; const an = occ[i] - 1, o = objEm(an); if (!o) continue; const q = K[o.k];
    if (q.hp) { if (o.vz && o.vz > S.t) return { s: 'Sem frutos por enquanto', f: () => som('nao') }; return { s: q.arv ? 'Cortar' : q.min ? 'Minerar ' + q.n.toLowerCase() : o.k === 'acai' ? 'Colher açaí' : 'Cortar capim', rep: 1, f: () => { eu.st = 2; eu.sta = .34; eu.alvo = an; } }; }
    if (q.arm) return { s: o.s === 2 ? 'Pegar ' + ITENS[o.b] : o.s ? 'Armada, esperando...' : 'Colocar isca', f: () => o.s === 1 ? som('nao') : pede({ a: 'usa', i: an }) };
    if (q.hor) return { s: S.t - o.t >= 150 ? 'Colher' : 'Crescendo...', f: () => pede({ a: 'usa', i: an }) };
    if (o.k === 'galinheiro' || o.k === 'viveiro') return { s: o.k === 'viveiro' ? 'Cuidar do viveiro' : 'Cuidar das galinhas', f: () => pede({ a: 'usa', i: an }) };
    if (o.k === 'fogueira') return { s: 'Descansar no fogo', f: () => { if (eu.en > 95) { eu.fala = 'Que fogo bom!'; eu.falaT = 2; } eu.en = 100; som('come'); } };
    if (q.casa) return { s: o.u ? 'Dormir' : 'Bater na porta', f: () => o.u ? pede({ a: 'dorme' }) : balao('Quem é? Entra, a porta tá aberta!') };
    if (o.k === 'casa') return { s: 'Bater na porta', f: () => balao(['Oi, vizinho!', 'Hoje tem peixe assado!', 'Que calor, hein?', 'Já tomou açaí hoje?', 'Agora não, tô vendo o jogo!'][an % 5]) };
    if (o.k === 'igreja') return { s: 'Olhar', f: () => balao('A igreja da Velha Marabá, pertinho do rio.') }; if (o.k === 'museu') return { s: 'Olhar', f: () => balao('Um casarão antigo, cheio de história da cidade.') };
    if (o.k === 'loja') return { s: 'Olhar', f: () => balao(['Mercado fechado para o almoço.', 'Fale com o Tião, aqui na frente.', 'Casa da Bia. Ela cuida dos bichos.', 'Escola da professora Luzia.', 'Porto dos barqueiros.'][o.c || 0]) };
    if (o.k === 'placa') return { s: 'Ler a placa', f: () => balao(an % W === 62 ? 'Terreno livre! Construam aqui.' : 'Serra de Carajás: ferro, cobre e ouro.') }; if (o.k === 'mina') return { s: 'Olhar', f: () => balao('A mina é funda e escura. Melhor bater nas pedras de fora.') };
  }
  const a = aguaNaFrente(); if (a) return { s: 'Pescar', f: () => lanca(a) }; return null;
}
function balao(s) { eu.fala = s; eu.falaT = 3.5; som('fala'); }
function lanca(a) { pescando = { x: a[0], y: a[1], s: 0, t: 2 + Math.random() * 5, p: 0 }; som('agua'); }
function sorteiaPeixe() { const f = -gS[(Math.floor(pescando.y) * 2 + 1) * GW + Math.floor(pescando.x) * 2 + 1], l = Object.keys(PEIXES).map(k => [k, PEIXES[k][2] * (PEIXES[k][1] > 15 ? clamp(f / 2, .5, 2.6) : 1)]); let t = 0; l.forEach(a => t += a[1]); let r = Math.random() * t; for (const a of l) { r -= a[1]; if (r <= 0) return a[0]; } return 'piaba'; }
function puxa() { const f = pescando; if (!f) return; if (f.s === 0) { pescando = null; return; } if (f.s === 1) { f.s = 2; f.k = sorteiaPeixe(); f.dif = 1 + PEIXES[f.k][1] / 45; f.p = .35; f.t = 9; som('agua'); return; } f.p += .13; som('linha'); if (f.p >= 1) { pede({ a: 'peixe', k: f.k }); pescando = null; folga = .9; som('agua'); } }
function pesca(dt) { const f = pescando; if (!f) return; f.t -= dt; if (f.s === 0 && f.t <= 0) { f.s = 1; f.t = 1.3; som('mordeu'); vibra(); } else if (f.s === 1 && f.t <= 0) { pescando = null; toast('Escapou! Puxe na hora certa.', null, 'nao'); } else if (f.s === 2) { f.p -= dt * .3 * f.dif; if (f.p <= 0) { pescando = null; toast('O peixe escapou!', null, 'nao'); } } }
function vibra() { try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) { } }
function desceVeic() {
  const v = eu.v; if (!v) return; if (v.by2 === eu.id) { pede({ a: 'desce' }); saiPerto(1); return; } const vx = eu.x, vy = eu.y, barco = K[v.k] && K[v.k].barco; const p = achaChao(vx, vy, barco ? 3.2 : 1.6); if (!p) { toast('Chegue mais perto da terra', null, 'nao'); return; } pede({ a: 'desce', x: +vx.toFixed(2), y: +vy.toFixed(2), d: eu.d }); eu.x = p[0]; eu.y = p[1]; som('pega');
}
function saiPerto() { const p = achaChao(eu.x, eu.y, 3.2); if (p) { eu.x = p[0]; eu.y = p[1]; } }
function achaChao(x, y, R0) { for (let r = .8; r <= R0; r += .4) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28 + 1.57, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r; if (!colide(nx, ny)) return [nx, ny]; } return null; }
function ajustaPondo() {
  if (!pondo) return; const fx = eu.x + VX[eu.d] * 1.1, fy = eu.y + VY[eu.d] * 1.1;
  if (pondo.k === 'tira') { const tx = Math.floor(fx), ty = Math.floor(fy), i = ty * W + tx, a = occ[i] ? occ[i] - 1 : i, o = objEm(a); pondo.i = a; pondo.ok = !!(o && o.u); pondo.x = a % W; pondo.y = Math.floor(a / W); return; }
  const q = K[pondo.k], w = q.w || 1, h = q.h || 1; let x = Math.floor(fx), y = Math.floor(fy); if (eu.d === 3) x -= w - 1; if (eu.d === 2) y -= h - 1; if (eu.d === 0 || eu.d === 2) x -= Math.floor((w - 1) / 2);
  if (q.barco) { const a = aguaNaFrente(); if (a) { x = Math.floor(a[0]); y = Math.floor(a[1]); } } pondo.x = x; pondo.y = y; const emCima = !q.barco && eu.x > x - .3 && eu.x < x + w + .3 && eu.y > y - .3 && eu.y < y + h + .3; pondo.ok = livrePara(pondo.k, x, y) && !(q.s && emCima) && tem(q.c);
}

/* ---- laço principal ---- */
function passo(dt) {
  S.t += dt; folga -= dt; tBat += dt; tPos += dt; Rede.tick();
  if (inp.press.A && folga <= 0) { acao = achaAcao(); if (acao) acao.f(); } else if (inp.held.A && acao && acao.rep && eu.sta <= 0) acao.f();
  if (inp.press.B) { if (pondo) { pondo = null; som('nao'); } else if (pescando) pescando = null; else if (eu.v) desceVeic(); }
  if (eu.sta > 0) { eu.sta -= dt; if (eu.sta <= 0) { eu.st = 0; pede({ a: 'bate', i: eu.alvo }); } }
  anda(dt); empurraTrem(); ajustaPondo(); pesca(dt); if (pescando) eu.st = 3; else if (eu.st === 3) eu.st = 0;
  if (eu.falaT > 0) eu.falaT -= dt;
  for (const k in outros) { const o = outros[k]; if (o.falaT > 0) o.falaT -= dt; if (o.x == null) continue; const f = Math.min(1, dt * 11); const dx = o.tx - o.x, dy = o.ty - o.y; o.x += dx * f; o.y += dy * f; o.an += o.mv ? dt * (7 + Math.hypot(dx, dy) * 6) : 0; }
  if (dono) { simula(dt); if (tBat > 1) { tBat = 0; batida(); } }
  else { for (const k in bichos) { const b = bichos[k], f = Math.min(1, dt * 7); b.x += (b.tx - b.x) * f; b.y += (b.ty - b.y) * f; } if (Date.now() - donoVisto > 7000) { const ids = Object.keys(outros); if (ids.every(k => k === donoId || eu.id < k) || Date.now() - donoVisto > 12000) viraDono(); } }
  if (tPos > (Rede.direto() ? .066 : .13)) enviaPos();
  if (!S.c.praia && !eu.v && eu.x > 66 && eu.x < 83 && eu.y > 33 && eu.y < 42 && quadro % 60 === 0) pede({ a: 'praia' });
  efeitos = efeitos.filter(e => { e.t -= dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vy += dt * 9; return e.t > 0; }); for (const k in sacode) if ((sacode[k] -= dt) <= 0) delete sacode[k]; if (treme > 0) treme -= dt;
  const t = trem(); if (t.on && Math.abs(eu.x - TRILHO) < 14 && Math.abs(eu.y - t.y) < 18 && !apitou) { apitou = 1; som('trem'); } if (!t.on) apitou = 0;
  if (Math.random() < dt * .1 && hora() > 5.5 && hora() < 18) som('canto');
}
let apitou = 0;

/* ---- desenho ---- */
let tela, g2, VW = 640, VH = 360, camX = 0, camY = 0, luzC, luzG, luzS, escala = 3;
function ajustaTela() { const dpr = Math.min(window.devicePixelRatio || 1, 3), w = innerWidth * dpr, h = innerHeight * dpr, m = Math.min(w, h); escala = Math.max(1, Math.round(m / 370)); VW = Math.ceil(w / escala); VH = Math.ceil(h / escala); tela.width = VW; tela.height = VH; g2 = tela.getContext('2d'); g2.imageSmoothingEnabled = false; luzC = cv(Math.ceil(VW / 2), Math.ceil(VH / 2)); luzG = luzC.getContext('2d'); }
function criaLuz() { luzS = cv(128, 128); const g = luzS.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.65)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
function sombra(x, y, rx, ry) { g2.fillStyle = 'rgba(40,24,20,.28)'; g2.beginPath(); g2.ellipse(x, y, rx, ry, 0, 0, 7); g2.fill(); }
function spr(c, x, y) { g2.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); }
function desenhaObj(o, tx, ty, i, X, Y) { // X,Y: canto do bloco na tela
  const q = K[o.k], w = (q.w || 1) * T, h = (q.h || 1) * T, cx = X + w / 2 + (sacode[i] ? Math.sin(sacode[i] * 60) * 2 : 0), by = Y + h; let a = SP[o.k], c; if (!a) return;
  if (q.hor) { const id = (S.t - o.t) / 150; g2.drawImage(a[id >= 1 ? 2 : id > .45 ? 1 : 0], X - 2, Y - 8); return; }
  if (o.k === 'arapuca' || o.k === 'gaiola') { sombra(cx, by - 5, 16, 5); spr(a[o.s === 2 ? 1 : 0], cx, by); if (o.s === 2) { const b = SP[o.b]; if (b && quadro % 30 < 22) spr(b[(quadro >> 4) & 1], cx, by - 2); g2.fillStyle = '#ffe27a'; g2.fillRect(cx - 2, by - 50 + Math.sin(quadro / 8) * 2, 4, 9); g2.fillRect(cx - 2, by - 38 + Math.sin(quadro / 8) * 2, 4, 4); } else if (!o.s) { g2.fillStyle = 'rgba(0,0,0,.18)'; g2.fillRect(cx - 14, by - 6, 28, 3); } return; }
  if (o.k === 'casa' || o.k === 'loja') c = a[(o.c || 0) % a.length]; else if (o.k === 'fogueira') c = a[(quadro >> 3) % 3]; else c = a[Math.floor(hash(tx, ty, 5) * a.length)];
  if (o.k === 'vagao') { X = (28.5 + (Math.sin(S.t * .25) + 1) * 2) * T - camX; spr(c, X, by + 6); return; }
  if (q.arv || o.k === 'acai') sombra(cx, by - 5, o.k === 'acai' ? 15 : 27, o.k === 'acai' ? 5 : 11); else if (w > T && o.k !== 'banca') { g2.fillStyle = 'rgba(40,24,20,.25)'; g2.fillRect(cx - w / 2 - 4, by - 6, w + 12, 9); } else if (o.k !== 'cerca' && o.k !== 'cascalho') sombra(cx, by - 5, 15, 5);
  let alfa = 1; if (c.height > 80) { const ex = eu.x * T - camX, ey = eu.y * T - camY; if (Math.abs(ex - cx) < c.width * .42 && ey < by - 6 && ey > by - c.height + 14) alfa = .5; } g2.globalAlpha = alfa;
  if (o.k === 'viveiro') { spr(a[0], cx, by); (o.b || []).forEach((b, j) => { if (SP[b]) spr(SP[b][Math.sin(S.t * 2 + j * 2) > .8 ? 1 : 0], cx - 18 + (j % 3) * 18, by - 8 - (j > 2 ? 0 : 26)); }); spr(a[1], cx, by); }
  else spr(c, cx, by); g2.globalAlpha = 1;
  if (o.k === 'galinheiro') { const n = i === 88 * W + 134 && !o.u ? 4 : o.n || 0; for (let j = 0; j < n; j++) { const s = S.t * .25 + j * 2.4, px = cx + Math.sin(s) * 40, py = by + 14 + Math.sin(s * 1.7 + j) * 8, d = Math.cos(s) > 0; g2.save(); if (!d) { g2.translate(px * 2, 0); g2.scale(-1, 1); } spr(SP.galinha[(quadro >> 3) & 1], px, py); g2.restore(); } if (o.n && S.t - o.t > 60) { g2.drawImage(SP.i_ovo[0], cx - 12, by - 104 + Math.sin(quadro / 10) * 2); } }
}
function desenhaVeic(v, x, y, d, gente) { // gente: [{o,an,mv,st}]
  const s = SP[v.k + (v.c || 0)][d], X = x * T - camX, Y = y * T - camY, bar = K[v.k];
  if (bar) { const bob = Math.sin(S.t * 2 + x) * 1.5; g2.fillStyle = 'rgba(20,50,90,.3)'; g2.beginPath(); g2.ellipse(X, Y + 6, d & 1 ? 46 : 18, d & 1 ? 9 : 34, 0, 0, 7); g2.fill(); if (gente && gente[0].mv) { g2.fillStyle = 'rgba(220,240,248,.7)'; for (let k = 0; k < 6; k++) { const q = (S.t * 3 + k) % 6; g2.fillRect(X - VX[d] * (42 + q * 6) + (VX[d] ? 0 : (k % 2 ? 9 : -9) * (1 + q * .3)), Y - VY[d] * (36 + q * 6) + (VY[d] ? 0 : (k % 2 ? 7 : -3)), 5, 2); } } const by = Y + (d & 1 ? 14 : 38) + bob; spr(s, X, by); if (gente) gente.forEach((p, j) => { const im = spPessoa(p.o, d, 0, p.st === 3 ? 3 : 1), ox = VX[d] * (j ? -16 : 10), oy = VY[d] * (j ? -20 : 8); g2.drawImage(im, 0, 0, 44, 50, Math.round(X - 22 + ox), Math.round(Y - 46 + oy + bob), 44, 50); }); return; }
  sombra(X, Y + 2, d & 1 ? 26 : 11, 5); const tr = gente && gente[0].mv && v.k === 'moto' ? (quadro >> 1) & 1 : 0, by = Y + 5 - tr;
  const gp = () => { if (gente) for (let j = gente.length - 1; j >= 0; j--) { const p = gente[j], ox = VX[d] * (j ? -13 : -3), oy = VY[d] * (j ? -6 : 0); spr(spPessoa(p.o, d, 0, 1), X + ox, by - (v.k === 'moto' ? 15 : 17) + oy); } }; if (d === 0) { gp(); spr(s, X, by); } else { spr(s, X, by); gp(); }
}
function boia(x, y, s, px, py, d) { const X = x * T - camX, Y = y * T - camY + (s ? Math.sin(quadro / 2) * 3 + 3 : Math.sin(quadro / 14) * 1.5), a = px * T - camX + (d === 1 ? 26 : d === 3 ? -26 : 14), b = py * T - camY - 34; g2.strokeStyle = 'rgba(255,255,255,.8)'; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(a, b); g2.quadraticCurveTo((a + X) / 2, (b + Y) / 2 + 10, X, Y - 4); g2.stroke(); g2.strokeStyle = 'rgba(220,240,248,.7)'; g2.beginPath(); g2.ellipse(X, Y + 3, 7 + (quadro / 6 % 5), 3, 0, 0, 7); g2.stroke(); spr(SP.boia[0], X, Y + 4); }
function pessoaDes(p, x, y) { const X = x * T - camX, Y = y * T - camY; sombra(X, Y + 1, 11, 4); const fr = p.st === 2 ? Math.floor(S.t * 11) & 3 : p.mv ? Math.floor(p.an) & 3 : 0; spr(spPessoa(p.o, p.d, fr, p.st === 2 ? 2 : p.st === 3 ? 3 : 0), X, Y + 4); }
function escuro() { const h = hora(); return h < 5 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h < 17.7 ? 0 : h < 19.7 ? (h - 17.7) / 2 : 1; }
const chove = () => S.t > 200 && hash(Math.floor(S.t / 100), 5, 9) < .16;
function desenha() {
  const g = g2; camX = clamp(Math.round(eu.x * T - VW / 2), 0, Math.max(0, W * T - VW)); camY = clamp(Math.round((eu.y - .7) * T - VH / 2), 0, Math.max(0, H * T - VH)); if (treme > 0) { camX += Math.round(Math.sin(quadro * 2) * 4 * treme); }
  for (let cy = Math.floor(camY / CP); cy <= Math.floor((camY + VH) / CP); cy++) for (let cx = Math.floor(camX / CP); cx <= Math.floor((camX + VW) / CP); cx++) if (cx >= 0 && cy >= 0 && cx < W / CH && cy < H / CH) g.drawImage(chunk(cx, cy), cx * CP - camX, cy * CP - camY);
  const x0 = Math.max(0, Math.floor(camX / T) - 3), x1 = Math.min(W - 1, Math.floor((camX + VW) / T) + 2), y0 = Math.max(0, Math.floor(camY / T) - 2), y1 = Math.min(H - 1, Math.floor((camY + VH) / T) + 5);
  for (let y = y0; y <= Math.min(y1, y0 + VH / T + 3); y++) for (let x = x0; x <= x1; x++) if (agua[y * W + x] && hash(x, y, 33) < .07 && gS[(y * 2 + 1) * GW + x * 2 + 1] < -.9) { const f = (S.t * .7 + hash(x, y, 34) * 9) % 5; if (f < 3) g.drawImage(SP.onda[f < 1 ? 0 : f < 2 ? 1 : 2], x * T - camX + Math.round(f * 3), y * T - camY + 10); }
  const L0 = [], luzes = [], esc = escuro();
  for (const k in S.veh) { const v = S.veh[k]; if (!v || !SP[v.k + (v.c || 0)]) continue; let x = v.x, y = v.y, d = v.d & 3, ge = null; if (v.by) { const p = v.by === eu.id ? eu : outros[v.by]; if (p && p.x != null) { x = p.x; y = p.y; d = p.d; ge = [p]; if (v.by2) { const q = v.by2 === eu.id ? eu : outros[v.by2]; if (q) ge.push(q); } if (v.k === 'moto' && esc > .1) { luzes.push([x + VX[d] * 2.6, y + VY[d] * 2.6 - .3, 3.4, 1]); luzes.push([x + VX[d] * 5, y + VY[d] * 5 - .3, 3, 0]); } } } if (x < x0 - 2 || x > x1 + 3 || y < y0 - 2 || y > y1) continue; const it = { y: y, f: () => desenhaVeic(v, x, y, d, ge) }; if (K[v.k] && ponte[clamp(Math.floor(y), 0, H - 1) * W + clamp(Math.floor(x), 0, W - 1)]) it.f(); else L0.push(it); }
  for (const id in bichos) { const b = bichos[id]; if (b.k === 'jacare') { const X = b.x * T - camX, Y = b.y * T - camY; g.save(); if (b.d < 0) { g.translate(X * 2, 0); g.scale(-1, 1); } g.drawImage(SP.jacare[(quadro >> 4) & 1], 0, 0, 72, 17, X - 36, Y - 10, 72, 17); g.restore(); g.fillStyle = 'rgba(206,236,240,.6)'; g.fillRect(X - 26, Y + 7, 52, 1); } }
  g.drawImage(ponteC, PONTE.x0 * T - camX, PONTE.y0 * T - camY); g.drawImage(ponteC2, PONTE2.x0 * T - camX, PONTE2.y0 * T - camY);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x, o = objEm(i); if (!o || o.k === 'vazio') continue; const q = K[o.k], h = q.h || 1; if (q.luz && esc > .05) luzes.push([x + (q.w || 1) / 2, y + (q.luz === 2 ? -1 : h - .8), q.luz === 1 ? 2.6 : q.luz === 2 ? 4.2 : 5.5, q.luz > 1 ? 1 : .5]); if (q.hor) desenhaObj(o, x, y, i, x * T - camX, y * T - camY); else L0.push({ y: y + h - .12, f: () => desenhaObj(o, x, y, i, x * T - camX, y * T - camY) }); }
  for (const id in bichos) { const b = bichos[id]; if (b.k === 'jacare' || b.x < x0 || b.x > x1 || b.y < y0 - 1 || b.y > y1) continue; L0.push({ y: b.y + (b.f ? 3 : 0), f: () => { const X = b.x * T - camX, Y = b.y * T - camY, B = BICHOS[b.k], al = b.f ? 26 : 0, fr = b.f ? (quadro >> 2) & 1 : B.av ? 0 : b.m ? (quadro >> 3) & 1 : 0, pulo = B.av && b.m && !b.f ? Math.abs(Math.sin(S.t * 12)) * 4 : 0; sombra(X, Y, SP[b.k][0].width * .3, 3); g.save(); if (b.d < 0) { g.translate(X * 2, 0); g.scale(-1, 1); } spr(SP[b.k][fr], X, Y + 3 - al - pulo); g.restore(); } }); }
  NPC.forEach(n => { const p = npcPos(n, S.t); if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) return; const q = { o: n.o, d: p.d, mv: p.m, an: S.t * 6, st: 0 }; L0.push({ y: p.y, f: () => pessoaDes(q, p.x, p.y) }); });
  [eu].concat(Object.keys(outros).map(k => outros[k])).forEach(p => { if (p.x == null) return; luzes.push([p.x, p.y - .5, 2.3, 0]); const v = veicDe(p.id); if (!v) L0.push({ y: p.y, f: () => pessoaDes(p, p.x, p.y) }); const bo = p === eu ? (pescando && [pescando.x, pescando.y, pescando.s]) : p.bo; if (bo) L0.push({ y: p.y + .1, f: () => boia(bo[0], bo[1], bo[2], p.x, p.y, p.d) }); });
  const tr = trem(); if (tr.on) { for (let k = 0; k < 9; k++) { const y = tr.y + (k ? 4 + (k - 1) * 2.95 : 0); L0.push({ y: y + 2.8, f: () => { g.fillStyle = 'rgba(40,24,20,.3)'; g.fillRect(TRILHO * T - camX - 20, y * T - camY, 50, k ? 92 : 126); g.drawImage(SP.trem[k ? 1 : 0], TRILHO * T - camX - 26, Math.round(y * T - camY)); } }); } luzes.push([TRILHO, tr.y - 2, 5, 1]); }
  if (pondo) L0.push({ y: 999, f: () => { const q = K[pondo.k], X = pondo.x * T - camX, Y = pondo.y * T - camY, o = pondo.k === 'tira' ? objEm(pondo.i) : null, qq = q || (o && K[o.k]) || {}, w = (qq.w || 1) * T, h = (qq.h || 1) * T; if (q) { g.globalAlpha = .7; if (q.barco) spr(SP[pondo.k + '0'][1], X + 16, Y + 30); else desenhaObj({ k: pondo.k, s: 1, t: S.t - 200, b: [] }, 0, 0, -1, X, Y); g.globalAlpha = 1; } g.fillStyle = pondo.ok ? 'rgba(120,230,120,.35)' : 'rgba(240,70,60,.4)'; g.fillRect(X, Y, w, h); g.strokeStyle = pondo.ok ? '#c8ffb0' : '#ff9a8a'; g.lineWidth = 2; g.strokeRect(X + 1, Y + 1, w - 2, h - 2); } });
  L0.sort((a, b) => a.y - b.y); for (const o of L0) o.f();
  efeitos.forEach(e => { g.fillStyle = e.c; g.fillRect(Math.round(e.x * T - camX), Math.round(e.y * T - camY), 4, 3); });
  const h = hora(), por = h > 16.6 && h < 19.4 ? 1 - Math.abs(h - 18) / 1.4 : h > 5 && h < 7 ? 1 - Math.abs(h - 6) : 0; if (por > 0) { g.fillStyle = 'rgba(255,120,40,' + (por * .2).toFixed(3) + ')'; g.fillRect(0, 0, VW, VH); }
  const chuva = chove(), al = Math.max(esc * .68, chuva ? .22 : 0);
  if (al > .02) { luzG.globalCompositeOperation = 'source-over'; luzG.clearRect(0, 0, luzC.width, luzC.height); luzG.fillStyle = 'rgba(12,16,54,' + al.toFixed(3) + ')'; luzG.fillRect(0, 0, luzC.width, luzC.height); luzG.globalCompositeOperation = 'destination-out'; const pul = 1 + Math.sin(S.t * 9) * .02; luzes.forEach(l => { const r = l[2] * T * pul; luzG.drawImage(luzS, (l[0] * T - camX - r) / 2, (l[1] * T - camY - r) / 2, r, r); }); g.imageSmoothingEnabled = true; g.drawImage(luzC, 0, 0, luzC.width * 2, luzC.height * 2); g.imageSmoothingEnabled = false; if (esc > .1) luzes.forEach(l => { if (!l[3]) return; const X = l[0] * T - camX, Y = l[1] * T - camY, r = l[2] * T * .8, q = g.createRadialGradient(X, Y, 2, X, Y, r); q.addColorStop(0, 'rgba(255,170,70,' + (.3 * esc * l[3]).toFixed(3) + ')'); q.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = q; g.fillRect(X - r, Y - r, r * 2, r * 2); }); }
  if (chuva) { g.strokeStyle = 'rgba(200,220,240,.5)'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 70; k++) { const x = (hash(k, 1, 1) * VW * 1.2 + S.t * -90) % (VW * 1.2), y = (hash(k, 2, 1) * VH + S.t * 620) % VH, X = x < 0 ? x + VW * 1.2 : x; g.moveTo(X, y); g.lineTo(X - 2, y + 10); } g.stroke(); }
  if (pescando && pescando.s === 2) { const X = eu.x * T - camX - 26, Y = eu.y * T - camY - 72; R(g, X - 2, Y - 2, 56, 11, INK); R(g, X, Y, 52, 7, '#5a4a44'); R(g, X, Y, 52 * clamp(pescando.p, 0, 1), 7, pescando.p > .6 ? '#8fd050' : pescando.p > .3 ? '#f4c430' : '#e8541f'); }
}
