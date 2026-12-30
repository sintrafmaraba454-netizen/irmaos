/* ===== 2. MUNDO: mapa inspirado em Marabá (PA) ===== */
const W = 160, H = 120, N = W * H;
const TOC = [[168, 50, 9], [130, 46, 9], [104, 43, 8], [74, 38, 13], [52, 34, 10], [34, 20, 9], [24, -8, 9]]; // Rio Tocantins
const ITA = [[-8, 98, 4], [18, 91, 4], [34, 80, 4], [43, 62, 4], [49, 46, 5], [54, 36, 6]]; // Rio Itacaiúnas
const ASF = [ // asfalto
  [[57, 55], [70, 56], [84, 56], [91, 62], [92, 70]], [[60, 56], [60, 65], [84, 65], [84, 56]], [[72, 56], [72, 70]],
  [[-2, 64], [24, 66], [40, 68], [60, 70], [92, 70], [104, 72], [130, 76], [162, 78]], [[104, 72], [104, 20], [104, -2]],
  [[92, 70], [92, 84], [118, 84], [118, 74]], [[24, 66], [24, 55], [12, 55], [12, 65]]
];
const PIC = [ // estrada de piçarra (terra vermelha)
  [[92, 84], [70, 92], [54, 99], [44, 102]], [[54, 99], [48, 113], [30, 114]], [[118, 84], [130, 93], [142, 93]], [[104, 22], [118, 22], [118, 13], [104, 13]], [[104, 13], [84, 14], [66, 14]], [[24, 66], [14, 78]], [[130, 76], [134, 60]], [[66, 56], [66, 52]]
];
const LUGARES = [['Velha Marabá', 70, 60], ['Nova Marabá', 105, 79], ['Cidade Nova', 18, 59], ['São Félix', 112, 17], ['Praia do Tucunaré', 74, 37], ['Serra de Carajás', 30, 101], ['Fazenda', 141, 91], ['Castanhal', 138, 108], ['Rio Tocantins', 126, 46], ['Rio Itacaiúnas', 33, 81]];
const TRILHO = 107.5, PONTE = { x0: 102, x1: 110, y0: 32, y1: 54 }, PONTE2 = { x0: 34, x1: 47, y0: 66, y1: 71 };
const PLAT = { x: 30, y: 102, rx: 15, ry: 8 };

function dSeg(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy), 0, 1), qx = a[0] + dx * t - px, qy = a[1] + dy * t - py; return [Math.sqrt(qx * qx + qy * qy), t]; }
function dRio(x, y, P) { let m = 99; for (let i = 0; i < P.length - 1; i++) { const r = dSeg(x, y, P[i], P[i + 1]), v = r[0] - (P[i][2] + (P[i + 1][2] - P[i][2]) * r[1]); if (v < m) m = v; } return m; }
function dVia(x, y, V) { let m = 99; for (const P of V) for (let i = 0; i < P.length - 1; i++) { const d = dSeg(x, y, P[i], P[i + 1])[0]; if (d < m) m = d; } return m; }
function fShore(x, y) { const n = (vnoise(x * .35, y * .35, 4) - .5) * 1.8; const ex = (x - 74) / 9, ey = (y - 37.5) / 4.4, il = (1 - Math.sqrt(ex * ex + ey * ey)) * 4.2; return Math.max(Math.min(dRio(x, y, TOC), dRio(x, y, ITA)), il) + n * .6; }
function fPlat(x, y) { const ex = (x - PLAT.x) / PLAT.rx, ey = (y - PLAT.y) / PLAT.ry; return (1 - Math.sqrt(ex * ex + ey * ey)) * 8 + (vnoise(x * .4, y * .4, 7) - .5) * 1.4; }

// campos em meia-célula, para o chão ter bordas naturais
const GW = W * 2 + 1, GH = H * 2 + 1;
let gS, gA, gP, gH, gV;
const agua = new Uint8Array(N), ponte = new Uint8Array(N), penh = new Uint8Array(N), via = new Uint8Array(N);
const base = new Array(N), occ = new Int32Array(N); // occ = âncora+1 do objeto sólido naquele bloco
const naPonte = (x, y) => (x >= PONTE.x0 && x < PONTE.x1 && y >= PONTE.y0 && y < PONTE.y1) || (x >= PONTE2.x0 && x < PONTE2.x1 && y >= PONTE2.y0 && y < PONTE2.y1);

// tipos de objetos: w,h = blocos ocupados. s=sólido
const K = {
  mang: { n: 'Mangueira', s: 1, arv: 1, hp: 4, d: { madeira: 3, manga: 1 } }, cast: { n: 'Castanheira', s: 1, arv: 1, hp: 6, d: { madeira: 5, castanha: 2 } }, acai: { n: 'Açaizeiro', s: 1, hp: 2, d: { acai: 3, palha: 1 }, colhe: 1 },
  mato: { n: 'Capim', hp: 1, d: { palha: 3 }, colhe: 1 }, toco: {}, cascalho: {}, pedra: { n: 'Pedra', s: 1, min: 1, hp: 4, d: { pedra: 3 } }, ferro: { n: 'Ferro', s: 1, min: 1, hp: 5, d: { ferro: 2, pedra: 1 } }, cobre: { n: 'Cobre', s: 1, min: 1, hp: 5, d: { cobre: 2, pedra: 1 } }, ouro: { n: 'Ouro', s: 1, min: 1, hp: 7, d: { ouro: 1, pedra: 1 } },
  casa: { w: 3, h: 2, s: 1, luz: 1 }, loja: { w: 3, h: 2, s: 1, luz: 1 }, igreja: { w: 3, h: 2, s: 1, luz: 1 }, museu: { w: 4, h: 2, s: 1, luz: 1 }, mina: { w: 3, h: 2, s: 1 }, vagao: { s: 1 }, poste: { s: 1, luz: 2 }, placa: { s: 1 }, banco: { s: 1 }, banca: { w: 2, h: 1, s: 1 }, guarda: { s: 1 },
  fogueira: { n: 'Fogueira', s: 1, luz: 3, c: { madeira: 5, pedra: 3 }, i: 'Assa peixe e ilumina a noite' }, cerca: { n: 'Cerca', s: 1, c: { madeira: 1 }, i: 'Para cercar o terreno' },
  arapuca: { n: 'Arapuca', c: { madeira: 3, palha: 2 }, i: 'Pega passarinhos. Isca: milho', arm: 1 }, gaiola: { n: 'Armadilha de caixa', w: 1, h: 1, c: { madeira: 8, ferro: 1 }, i: 'Pega cutia, tatu e capivara. Isca: mandioca', arm: 1 },
  tomate: { n: 'Horta de tomate', w: 2, h: 2, c: { madeira: 4 }, i: 'Colheita que vende bem', hor: 'tomate' }, milho: { n: 'Roça de milho', w: 2, h: 2, c: { madeira: 4 }, i: 'Comida e isca de passarinho', hor: 'milho' }, mandioca: { n: 'Roça de mandioca', w: 2, h: 2, c: { madeira: 4 }, i: 'Comida e isca de bicho grande', hor: 'mandioca' },
  galinheiro: { n: 'Galinheiro', w: 3, h: 2, s: 1, c: { madeira: 20, palha: 8 }, i: 'As galinhas botam ovos aqui' }, viveiro: { n: 'Viveiro', w: 2, h: 1, s: 1, c: { madeira: 15, ferro: 2 }, i: 'Casa para os passarinhos que você pegou' },
  palhoca: { n: 'Casa de palha', w: 3, h: 2, s: 1, luz: 1, casa: 1, c: { madeira: 25, palha: 20 }, i: 'Dá para dormir e passar a noite' }, palafita: { n: 'Casa ribeirinha', w: 3, h: 2, s: 1, luz: 1, casa: 1, c: { madeira: 50, pedra: 15, ferro: 4 }, i: 'Casa colorida de tábua, estilo beira-rio' },
  canoa: { n: 'Canoa', barco: 1, c: { madeira: 15 }, i: 'Barco a remo. Construa perto da água' }, rabeta: { n: 'Rabeta', barco: 1, c: { madeira: 30, motor: 1 }, i: 'Barco a motor, bem mais rápido' }
};
const CONSTRUIR = ['fogueira', 'arapuca', 'gaiola', 'canoa', 'rabeta', 'galinheiro', 'viveiro', 'milho', 'mandioca', 'tomate', 'palhoca', 'palafita', 'cerca'];
const ITENS = { grana: 'Dinheiro', madeira: 'Madeira', palha: 'Palha', pedra: 'Pedra', ferro: 'Ferro', cobre: 'Cobre', ouro: 'Ouro', acai: 'Açaí', castanha: 'Castanha', manga: 'Manga', ovo: 'Ovo', tomate: 'Tomate', milho: 'Milho', mandioca: 'Mandioca', motor: 'Motor de rabeta' };
Object.keys(PEIXES).forEach(k => ITENS[k] = PEIXES[k][0]); Object.keys(BICHOS).forEach(k => ITENS[k] = BICHOS[k].n);
const PRECO = { acai: 5, castanha: 6, manga: 3, ovo: 6, tomate: 5, milho: 4, mandioca: 5, madeira: 2, palha: 1, pedra: 2, ferro: 9, cobre: 12, ouro: 45 }; Object.keys(PEIXES).forEach(k => PRECO[k] = PEIXES[k][1]);
const COMIDA = { acai: 30, castanha: 20, manga: 20, ovo: 15, tomate: 15, milho: 15, mandioca: 20 }; Object.keys(PEIXES).forEach(k => COMIDA[k] = 35);

const NPC = [
  { id: 'chico', n: 'Seu Chico', x: 70.2, y: 53.6, r: 1.2, o: { b: 0, p: 3, h: 5, e: 0, c: 0, k: 7, t: 1, f: 1 }, f: ['Égua, mano! Hoje o rio tá bom de peixe.', 'Fica na beira, olha pra água e lança a linha. Quando a boia afundar, puxa!', 'Tucunaré grande gosta do meio do rio. Vai de canoa.'] },
  { id: 'raimunda', n: 'Dona Raimunda', x: 75.5, y: 54.3, r: .5, o: { b: 0, p: 3, h: 0, e: 4, c: 5, k: 7, t: 0 }, f: ['Olha o açaí fresquinho! Eu compro tudo que tu pescar e colher.', 'Traz ovo, peixe, castanha... pago na hora.'], vende: ['peixe', 'acai', 'castanha', 'manga', 'ovo', 'tomate', 'milho', 'mandioca'], op: [['Comprar 5 milhos', { grana: 15 }, { milho: 5 }], ['Comprar 5 mandiocas', { grana: 18 }, { mandioca: 5 }]] },
  { id: 'tiao', n: 'Tião da Oficina', x: 98.5, y: 82.5, r: .6, o: { b: 0, p: 4, h: 0, e: 0, c: 3, k: 3, t: 2, f: 1 }, f: ['Moto aqui é revisada! Já sai andando.', 'Segura firme na piçarra que ela escorrega.'], op: [['Comprar bicicleta', { grana: 50 }, { V: 'bike' }], ['Comprar moto', { grana: 200 }, { V: 'moto' }], ['Comprar motor de rabeta', { grana: 120 }, { motor: 1 }]] },
  { id: 'bia', n: 'Bia, bióloga', x: 79.5, y: 68.5, r: .8, o: { b: 0, p: 2, h: 1, e: 3, c: 4, k: 7, t: 0 }, f: ['Eu estudo os bichos da região. Traz pra mim o que você pegar: eu anoto e solto na mata.', 'Pago um prêmio por cada bicho. Os raros valem mais!'], bichos: 1 },
  { id: 'zepedro', n: 'Zé Pedro', x: 39.5, y: 104.5, r: 1.2, o: { b: 0, p: 3, h: 0, e: 0, c: 2, k: 7, t: 3, f: 1 }, f: ['Aqui na serra tem ferro, cobre e até ouro. É só bater na pedra.', 'O trem leva o minério lá pro Maranhão. Cuidado na linha!'], vende: ['pedra', 'ferro', 'cobre', 'ouro'] },
  { id: 'socorro', n: 'Dona Socorro', x: 137.5, y: 91.5, r: 1.5, o: { b: 0, p: 1, h: 2, e: 4, c: 8, k: 3, t: 1 }, f: ['Bem-vindo à fazenda! Quer levar umas galinhas?', 'Galinheiro cheio é ovo todo dia.'], op: [['Comprar galinha', { grana: 20 }, { galinha: 1 }], ['Comprar 10 palhas', { grana: 12 }, { palha: 10 }]] },
  { id: 'manel', n: 'Seu Manel', x: 100.5, y: 19.8, o: { b: 0, p: 2, h: 5, e: 5, c: 6, k: 3, t: 1, f: 1 }, f: ['São Félix fica do outro lado do rio. Dá pra vir pela ponte ou de barco.', 'De noite aparece jacaré na beira. Olho vivo!'], vende: ['madeira', 'palha'], op: [['Comprar 10 madeiras', { grana: 35 }, { madeira: 10 }]] },
  { id: 'duda', n: 'Duda', x: 70.5, y: 62.5, r: 2.5, o: { b: 1, p: 3, h: 0, e: 2, c: 1, k: 3, t: 0 }, f: ['Bora brincar na Praia do Tucunaré? Só chega de barco!', 'Eu vi uma arara azul e amarela lá no castanhal!'] },
  { id: 'nando', n: 'Nando', x: 20.5, y: 57.5, r: 2.5, o: { b: 1, p: 2, h: 1, e: 1, c: 2, k: 7, t: 2 }, f: ['Aposto que tu não me ganha na bicicleta!', 'A orla é o melhor lugar pra ver o pôr do sol.'] },
  { id: 'luzia', n: 'Professora Luzia', x: 112.5, y: 82.5, r: 1.2, o: { b: 0, p: 4, h: 0, e: 2, c: 2, k: 5, t: 0 }, f: ['Sabia que aqui o Rio Itacaiúnas encontra o Rio Tocantins?', 'A castanheira é uma das árvores mais altas da Amazônia.'] },
  { id: 'beto', n: 'Beto', x: 74.5, y: 37, r: 1.4, o: { b: 0, p: 3, h: 0, e: 1, c: 3, k: 2, t: 0 }, f: ['Chegou na praia, mano! Aproveita que no inverno o rio cobre tudo.', 'Pesca daqui que dá peixe grande.'] }
];
NPC.forEach((n, i) => { n.i = i; if (n.r == null) n.r = 1.6; });
function npcPos(n, t) { // caminhada calculada pelo relógio: igual em todos os aparelhos
  const P = [[0, 0], [n.r, 0], [n.r * .6, n.r * .5], [-n.r * .8, n.r * .3]], seg = 6, q = (t + n.i * 3.7) / seg, a = Math.floor(q), u = clamp((q - a) * seg / 2.4, 0, 1), A = P[((a % 4) + 4) % 4], B = P[(((a + 1) % 4) + 4) % 4], dx = B[0] - A[0], dy = B[1] - A[1];
  return { x: n.x + A[0] + dx * u, y: n.y + A[1] + dy * u, m: u < 1, d: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (u < 1 && dy < 0 ? 2 : 0) };
}
const VEIC0 = { v1: { k: 'bike', c: 0, x: 63.5, y: 57.6, d: 1 }, v2: { k: 'moto', c: 0, x: 69.5, y: 57.6, d: 1 }, v3: { k: 'bike', c: 1, x: 22.3, y: 56.6, d: 1 }, v4: { k: 'moto', c: 1, x: 103.5, y: 82.6, d: 3 }, v5: { k: 'canoa', c: 0, x: 62.5, y: 50, d: 1 }, v6: { k: 'moto', c: 2, x: 112.5, y: 20.6, d: 3 } };
const INICIO = { x: 64.5, y: 58.8 };

function geraMundo() {
  gS = new Float32Array(GW * GH); gA = new Float32Array(GW * GH); gP = new Float32Array(GW * GH); gH = new Float32Array(GW * GH); gV = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i / 2, y = j / 2, k = j * GW + i; gS[k] = fShore(x, y); gA[k] = dVia(x, y, ASF); gP[k] = dVia(x, y, PIC) + (vnoise(x, y, 11) - .5) * .5; gH[k] = Math.abs(x - PLAT.x) < 22 && Math.abs(y - PLAT.y) < 13 ? fPlat(x, y) : -9; gV[k] = vnoise(x * .16, y * .16, 21) * .7 + vnoise(x * .5, y * .5, 22) * .3; if (Math.abs(x - 74) < 11 && Math.abs(y - 37.5) < 6) gV[k] *= .3; }
  const at = (g, x, y) => g[(y * 2 + 1) * GW + x * 2 + 1];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; agua[i] = at(gS, x, y) < .05 ? 1 : 0; ponte[i] = naPonte(x, y) ? 1 : 0; via[i] = at(gA, x, y) < 1.7 || at(gP, x, y) < 1.2 || (Math.abs(x + .5 - TRILHO) < 2) ? 1 : 0;
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const h = at(gH, x, y); if (h > -8 && h <= 0 && (at(gH, x, y - 1) > 0 || at(gH, x + 1, y) > 0 || at(gH, x - 1, y) > 0 || at(gH, x, y + 1) > 0)) { const i = y * W + x; if (!(at(gP, x, y) < 1.6) && !(x >= 29 && x <= 30 && y > PLAT.y)) penh[i] = 1; } }
  const livre = new Uint8Array(N); // blocos reservados
  const put = (k, x, y, extra) => { const q = K[k], w = q.w || 1, h = q.h || 1; for (let b = -1; b <= h; b++) for (let a = -1; a <= w; a++) { const i = (y + b) * W + x + a; if (i >= 0 && i < N) livre[i] = 1; } base[y * W + x] = Object.assign({ k: k }, extra); };
  // Velha Marabá
  put('igreja', 77, 59); put('museu', 62, 66); put('casa', 73, 57, { c: 1 }); put('casa', 80, 62, { c: 0 }); put('casa', 56, 57, { c: 2 }); put('casa', 56, 61, { c: 4 }); put('loja', 86, 63, { c: 4 }); put('casa', 74, 66, { c: 3 }); put('loja', 78, 66, { c: 2 }); put('casa', 67, 66, { c: 5 });
  put('banca', 74, 53); for (let x = 58; x < 84; x += 5) { put('poste', x, 53); if (x % 2 && x !== 73) put('banco', x + 2, 53); }
  // Nova Marabá
  put('loja', 96, 80, { c: 1 }); put('loja', 110, 80, { c: 3 }); [[95, 74, 0], [99, 75, 3], [111, 76, 2], [115, 79, 4], [94, 86, 1], [99, 86, 2], [110, 86, 0], [115, 86, 3], [88, 73, 4], [87, 78, 5]].forEach(a => put('casa', a[0], a[1], { c: a[2] }));
  [[94, 82], [101, 82], [115, 82], [90, 68], [98, 69]].forEach(a => put('poste', a[0], a[1]));
  // Cidade Nova
  [[14, 57, 3], [18, 52, 0], [14, 51, 4], [27, 57, 2], [27, 61, 1], [7, 58, 5], [16, 61, 2], [20, 61, 0]].forEach(a => put('casa', a[0], a[1], { c: a[2] })); put('loja', 27, 53, { c: 0 }); [[22, 63], [10, 60], [26, 65]].forEach(a => put('poste', a[0], a[1]));
  // São Félix
  [[110, 15, 1], [114, 17, 0], [120, 16, 2], [98, 14, 3]].forEach(a => put('casa', a[0], a[1], { c: a[2] })); put('palhoca', 98, 17); put('palhoca', 110, 24); put('palhoca', 86, 16);
  // Serra e fazenda
  put('mina', 32, 97); put('vagao', 31, 100); put('palhoca', 24, 98); put('palhoca', 36, 99); put('palhoca', 140, 88); put('galinheiro', 134, 88, { n: 0 }); put('milho', 144, 95, { t: -999 }); put('milho', 147, 95, { t: -999 }); put('tomate', 144, 98, { t: -999 }); put('mandioca', 147, 98, { t: -999 });
  for (let x = 131; x < 151; x++) { if (x % 1 === 0 && Math.abs(x - 137) > 1) base[86 * W + x] = { k: 'cerca' }; base[102 * W + x] = { k: 'cerca' }; } for (let x = 131; x < 151; x++) livre[86 * W + x] = livre[102 * W + x] = 1;
  put('guarda', 71, 38); put('guarda', 77, 36); put('guarda', 79, 38);
  put('placa', 62, 58); put('placa', 45, 100); put('fogueira', 27, 105);
  NPC.forEach(n => { for (let b = -2; b <= 2; b++) for (let a = -4; a <= 4; a++) livre[(Math.floor(n.y) + b) * W + Math.floor(n.x) + a] = 1; });
  for (let b = -2; b <= 3; b++) for (let a = -3; a <= 6; a++) livre[(58 + b) * W + 64 + a] = 1;
  for (let y = 53; y > 30; y--) if (!agua[y * W + 62] === false && agua[(y - 1) * W + 62] && agua[y * W + 61] && agua[y * W + 63]) { VEIC0.v5.y = y - .3; break; }
  // mata, capim e pedras
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (base[i] || livre[i] || agua[i] || via[i] || ponte[i] || penh[i]) continue; const s = at(gS, x, y); if (s < .9) continue;
    const r = hash(x, y, 51), v = at(gV, x, y), h = at(gH, x, y);
    if (h > .5) { if (r < .1) base[i] = { k: 'pedra' }; else if (r < .15) base[i] = { k: 'ferro' }; else if (r < .175) base[i] = { k: 'cobre' }; else if (r < .184) base[i] = { k: 'ouro' }; continue; }
    const cidade = (x > 54 && x < 90 && y > 50 && y < 70) || (x > 86 && x < 121 && y > 66 && y < 90) || (x > 5 && x < 33 && y > 49 && y < 66), faz = x > 128 && x < 152 && y > 84 && y < 104;
    const castanhal = x > 118 && y > 100 || y < 12 && x > 40 && x < 100 || x > 124 && y > 54 && y < 74; let dens = cidade ? .035 : faz ? .015 : (v - .34) * .5 + (castanhal ? .14 : 0); if (s < 3 && dens < .1) dens = .09;
    if (r < dens) { const q = hash(x, y, 52); base[i] = { k: s < 5 && q < .5 ? 'acai' : castanhal && q < .55 ? 'cast' : q < .12 ? 'cast' : q < .24 ? 'acai' : 'mang' }; }
    else if (r > (cidade ? .985 : .955)) base[i] = { k: 'mato' }; else if (r > (cidade ? .982 : .945)) base[i] = { k: 'pedra' }; else if (r > .9435 && !cidade) base[i] = { k: 'ferro' };
  }
}
function objEm(i) { return (i in S.mods) ? S.mods[i] : base[i]; }
function refazOcc() { occ.fill(0); for (let i = 0; i < N; i++) { const o = objEm(i); if (o) marca(i, o, i + 1); } }
function marca(i, o, v) { const q = K[o.k]; if (!q || (!q.s && !q.hor && !q.arm && o.k !== 'mato')) return; const w = q.w || 1, h = q.h || 1; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const j = i + a + b * W; if (j < N) occ[j] = v; } }
function solido(tx, ty, barco) {
  if (tx < 1 || ty < 1 || tx >= W - 1 || ty >= H - 1) return true; const i = ty * W + tx;
  if (barco) return !agua[i]; if (agua[i] && !ponte[i]) return true; if (penh[i]) return true;
  if (occ[i]) { const o = objEm(occ[i] - 1); if (o && K[o.k].s) return true; } return false;
}
function livrePara(k, x, y) { const q = K[k], w = q.w || 1, h = q.h || 1; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const tx = x + a, ty = y + b, i = ty * W + tx; if (tx < 1 || ty < 1 || tx >= W - 1 || ty >= H - 1) return false; if (q.barco) { if (!agua[i]) return false; continue; } if (agua[i] || ponte[i] || penh[i] || occ[i] || Math.abs(tx + .5 - TRILHO) < 1.5 || gA[(ty * 2 + 1) * GW + tx * 2 + 1] < 1.2) return false; } return true; }

/* ---- pintura do chão, em pedaços de 8x8 blocos guardados em memória ---- */
const CH = 8, CP = CH * T, chunks = {}; let chunkN = 0, ruido;
function preparaRuido() { ruido = new Float32Array(256 * 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const w = (a, b, s, p) => { const u = a / s, v = b / s, m = p; const xi = Math.floor(u), yi = Math.floor(v), fx = u - xi, fy = v - yi, h = (q, z) => hash(((q % m) + m) % m, ((z % m) + m) % m, s); return h(xi, yi) * (1 - fx) * (1 - fy) + h(xi + 1, yi) * fx * (1 - fy) + h(xi, yi + 1) * (1 - fx) * fy + h(xi + 1, yi + 1) * fx * fy; }; ruido[y * 256 + x] = w(x, y, 32, 8) * .5 + w(x, y, 8, 32) * .3 + w(x, y, 2, 128) * .2; } }
const COR = { fundo: [47, 98, 158], medio: [62, 120, 176], raso: [88, 152, 196], espuma: [206, 236, 240], molh: [208, 142, 84], areia: [236, 196, 128], areia2: [226, 182, 112], g1: [122, 150, 66], g2: [104, 134, 58], g3: [140, 164, 76], g4: [86, 116, 52], terra: [184, 104, 62], terra2: [168, 90, 52], asf: [98, 98, 106], asf2: [90, 90, 98], calc: [205, 190, 168], serra: [182, 146, 100], serra2: [168, 132, 90], fal: [112, 78, 58], fal2: [82, 55, 44] };
function chunk(cx, cy) {
  const key = cy * 1000 + cx; if (chunks[key]) { chunks[key].u = quadro; return chunks[key].c; }
  if (chunkN > 60) { let old = null; for (const k in chunks) if (!old || chunks[k].u < chunks[old].u) old = k; delete chunks[old]; chunkN--; }
  const c = cv(CP, CP), g = c.getContext('2d'), im = g.createImageData(CP, CP), d = im.data, x0 = cx * CP, y0 = cy * CP;
  for (let gy = 0; gy < CH * 2; gy++) for (let gx = 0; gx < CH * 2; gx++) {
    const I = Math.min(cx * CH * 2 + gx, GW - 2), J = Math.min(cy * CH * 2 + gy, GH - 2), k = J * GW + I;
    const q = [gS, gA, gP, gH, gV].map(G => [G[k], G[k + 1], G[k + GW], G[k + GW + 1]]), kh = Math.max(0, J - 3) * GW + I, hh = [gH[kh], gH[kh + 1], gH[kh + GW], gH[kh + GW + 1]], temH = q[3][0] > -8 || hh[0] > -8 || q[3][3] > -8;
    for (let py = 0; py < 16; py++) for (let px = 0; px < 16; px++) {
      const fx = px / 16, fy = py / 16, B = a => (a[0] * (1 - fx) + a[1] * fx) * (1 - fy) + (a[2] * (1 - fx) + a[3] * fx) * fy;
      const X = x0 + gx * 16 + px, Y = y0 + gy * 16 + py, n = ruido[(Y & 255) * 256 + (X & 255)], n2 = ruido[((Y * 2 + 90) & 255) * 256 + ((X * 2 + 37) & 255)], w = hash(X >> 1, Y >> 1, 3);
      const s = B(q[0]) + (n - .5) * .5, a = B(q[1]), p = B(q[2]) + (n2 - .5) * .7, v = B(q[4]) + (n - .5) * .35; let C;
      if (s < -1.5) C = w > .985 ? COR.medio : COR.fundo; else if (s < -.62) C = COR.medio; else if (s < -.14) C = COR.raso; else if (s < 0) C = COR.espuma;
      else if (s < .28) C = COR.molh;
      else {
        const orla = a < 1.45;
        if (orla) C = a > 1.2 ? (a > 1.38 ? COR.asf2 : COR.calc) : (w > .8 ? COR.asf2 : COR.asf);
        else if (p < .85) C = p > .7 || w > .8 ? COR.terra2 : COR.terra;
        else if (s < 1.35) C = n2 > .56 ? COR.areia2 : COR.areia;
        else if (v < .3) C = w > .85 ? COR.areia2 : n2 > .5 ? COR.areia : COR.areia2;
        else C = v < .335 ? COR.g3 : n2 > .62 ? COR.g3 : n2 < .36 ? COR.g4 : v > .62 ? COR.g2 : COR.g1;
        if (s < 1.42 && s >= 1.35 && C !== COR.asf && !orla && p >= .85 && v >= .3) C = COR.g4;
        if (temH) { const h = B(q[3]), up = B(hh); if (h > 0) { C = h < .16 ? COR.fal : p < .85 ? COR.terra : n2 > .55 ? COR.serra2 : COR.serra; } else if (up > 0 && p >= .85) { const col = hash(X >> 3, (Y + ((X >> 3) & 1) * 5) >> 4, 6); C = h > -.18 ? COR.fal2 : col > .5 ? COR.fal : (X & 7) < 1 ? COR.fal2 : [98, 67, 52]; } }
      }
      const o = ((gy * 16 + py) * CP + gx * 16 + px) * 4, j = (w - .5) * (s < 0 ? 5 : 12); d[o] = C[0] + j; d[o + 1] = C[1] + j; d[o + 2] = C[2] + j; d[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  // detalhes: capim, flores, pedrinhas
  for (let ty = 0; ty < CH; ty++) for (let tx = 0; tx < CH; tx++) { const x = cx * CH + tx, y = cy * CH + ty; if (x >= W || y >= H) continue; const i = y * W + x; if (agua[i] || via[i] || ponte[i]) continue; const s = gS[(y * 2 + 1) * GW + x * 2 + 1], v = gV[(y * 2 + 1) * GW + x * 2 + 1], serra = gH[(y * 2 + 1) * GW + x * 2 + 1] > 0; for (let k = 0; k < 3; k++) { const r = hash(x, y, 60 + k), px = tx * T + hash(x, y, 70 + k) * 28, py = ty * T + hash(x, y, 80 + k) * 26; if (serra || s < 1.3 || v < .3) { if (r < .22) { R(g, px, py, 3, 2, 'rgba(110,80,50,.55)'); R(g, px, py - 1, 2, 1, 'rgba(255,240,210,.6)'); } } else if (r < .3) { const cc = v > .5 ? '#5d7f35' : '#9db55a'; L(g, px, py + 5, px - 2, py, cc, 1); L(g, px + 1, py + 5, px + 1, py - 2, '#b4c86c', 1); L(g, px + 2, py + 5, px + 5, py + 1, cc, 1); } else if (r < .335) { const cc = ['#f7e27a', '#f2a0b8', '#ffffff', '#c89be0'][Math.floor(hash(x, y, 90 + k) * 4)]; L(g, px, py + 4, px, py, '#5d7f35', 1); R(g, px - 2, py - 2, 4, 4, cc); R(g, px - 1, py - 1, 2, 2, '#e09a20'); } } }
  g.save(); g.translate(-x0, -y0); g.scale(T, T); g.lineCap = 'butt'; g.strokeStyle = '#e6c24a'; g.lineWidth = .09; g.setLineDash([.7, .6]); ASF.forEach(P => { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }); g.restore();
  if (cx === Math.floor(TRILHO / CH)) trilhos(g, TRILHO * T - x0, 0, CP);
  // escadaria da serra
  g.save(); g.translate(-x0, -y0); const ex = 29 * T, ey = 109 * T; if (Math.abs(ex - x0) < 400 && Math.abs(ey - y0) < 400) for (let i = 0; i < 9; i++) { R(g, ex, ey + i * 7, 64, 7, '#8d8c90'); R(g, ex, ey + i * 7, 64, 2, '#b8b6b8'); R(g, ex, ey + i * 7 + 5, 64, 2, '#55545a'); } if (Math.abs(31 * T - x0) < 500 && Math.abs(100 * T - y0) < 400) { for (let i = 0; i < 16; i++) R(g, 27.6 * T + i * 12, 100.2 * T, 5, 26, '#6a4025'); R(g, 27.5 * T, 100.35 * T, 192, 3, '#b9c0c6'); R(g, 27.5 * T, 100.75 * T, 192, 3, '#8d929b'); } g.restore();
  chunks[key] = { c: c, u: quadro }; chunkN++; return c;
}
function trilhos(g, x, y, h) { R(g, x - 26, y, 52, h, 'rgba(120,112,104,.55)'); for (let j = 0; j < h; j += 10) { R(g, x - 24, y + j, 48, 6, '#6a4a34'); R(g, x - 24, y + j + 5, 48, 1, '#3a2720'); }[-15, 12].forEach(a => { R(g, x + a, y, 4, h, '#5d6068'); R(g, x + a, y, 2, h, '#c3c8ce'); }); }
let ponteC, ponteC2;
function criaPontes() {
  const w = (PONTE.x1 - PONTE.x0) * T, h = (PONTE.y1 - PONTE.y0) * T; ponteC = cv(w, h + 20); let g = ponteC.getContext('2d');
  R(g, 0, 0, w, h + 20, '#b9b2a4'); for (let y = 0; y < h; y += 64) { R(g, 0, y, w, 2, '#8d877a'); } const rx = (104 - PONTE.x0) * T; R(g, rx - 38, 0, 76, h + 20, '#62626a'); g.strokeStyle = '#e6c24a'; g.lineWidth = 3; g.setLineDash([22, 20]); g.beginPath(); g.moveTo(rx, 0); g.lineTo(rx, h); g.stroke(); trilhos(g, (TRILHO - PONTE.x0) * T, 0, h + 20);
  [0, w - 7, rx + 42].forEach(x => { R(g, x, 0, 7, h + 20, '#e8e2d2'); R(g, x + 5, 0, 2, h + 20, '#8d877a'); for (let y = 0; y < h; y += 32) R(g, x, y, 7, 5, '#a39c8c'); });
  const w2 = (PONTE2.x1 - PONTE2.x0) * T, h2 = (PONTE2.y1 - PONTE2.y0) * T; ponteC2 = cv(w2, h2 + 16); g = ponteC2.getContext('2d'); R(g, 0, 0, w2, h2, '#b9b2a4'); R(g, 0, h2, w2, 16, '#7d7668'); for (let x = 20; x < w2; x += 90) R(g, x, h2, 26, 16, '#9a9384'); g.save(); g.translate(-PONTE2.x0 * T, -PONTE2.y0 * T); g.scale(T, T); g.strokeStyle = '#62626a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(24, 66); g.lineTo(40, 68); g.lineTo(60, 70); g.stroke(); g.strokeStyle = '#e6c24a'; g.lineWidth = .09; g.setLineDash([.7, .6]); g.stroke(); g.restore();[0, h2 - 7].forEach(y => { R(g, 0, y, w2, 7, '#e8e2d2'); R(g, 0, y + 5, w2, 2, '#8d877a'); });
}
let mapaC;
function criaMapa() { mapaC = cv(W * 2, H * 2); const g = mapaC.getContext('2d'); for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) { const k = y * GW + x, s = gS[k]; let c = s < -1.5 ? '#2f629e' : s < 0 ? '#5898c4' : gA[k] < 1.2 ? '#6a6a72' : gP[k] < .8 ? '#b8683e' : gH[k] > 0 ? '#b69264' : s < 1.35 ? '#ecc480' : gV[k] < .3 ? '#e2c484' : '#7a9642'; R(g, x, y, 1, 1, c); } for (let i = 0; i < N; i++) { const o = base[i]; if (!o) continue; const x = (i % W) * 2, y = Math.floor(i / W) * 2; if (K[o.k].arv || o.k === 'acai') R(g, x, y, 2, 2, '#3a6b2c'); else if (K[o.k].w > 1) R(g, x, y, K[o.k].w * 2, 4, '#a4492c'); } R(g, 205, PONTE.y0 * 2, 8, 44, '#d8d2c2'); R(g, 68, 132, 26, 7, '#d8d2c2'); R(g, 214, 0, 2, 240, '#3a2720'); }
