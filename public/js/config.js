/* Tudo o que é fácil de ajustar no jogo: itens, custos, bichos, receitas e missões. */
export const W = 128;            // tamanho do mundo em blocos (1 bloco = 1 metro)
export const CHAO = 1;           // altura do terreno plano, onde dá para construir
export const DIA = 600;          // segundos que dura um dia inteiro
export const INICIO = { x: 64, z: 100 };
export const LAGO = { x: 77, z: 71, rx: 12, rz: 8.5 }; // ilhas antigas com construção na beira ficam com o lago pequeno (mundo.js, preparaLago)
export const MONTE = { x: 92, z: 42, r: 13 };

/* come = fome que mata, bebe = sede que mata */
export const ITENS = {
  madeira: { n: 'Madeira' }, pedra: { n: 'Pedra' }, fibra: { n: 'Fibra' }, ferro: { n: 'Ferro' }, semente: { n: 'Sementes' }, la: { n: 'Lã' }, couro: { n: 'Couro' },
  banana: { n: 'Banana', come: 14, bebe: 4 }, coco: { n: 'Coco', come: 8, bebe: 26 }, acai: { n: 'Açaí', come: 18, bebe: 6 }, frutinha: { n: 'Frutinhas', come: 8, bebe: 4 },
  milho: { n: 'Milho', come: 9 }, tomate: { n: 'Tomate', come: 8, bebe: 8 }, mandioca: { n: 'Mandioca', come: 6 }, abobora: { n: 'Abóbora', come: 9 },
  alface: { n: 'Alface', come: 6, bebe: 4 }, couve: { n: 'Couve', come: 7 }, cebolinha: { n: 'Cebolinha', come: 3 }, cheiro: { n: 'Cheiro-verde', come: 3 }, cenoura: { n: 'Cenoura', come: 9, bebe: 2 },
  ovo: { n: 'Ovo', come: 4 }, leite: { n: 'Leite', come: 10, bebe: 20 }, carne: { n: 'Carne crua', come: 5 }, peixe: { n: 'Peixe cru', come: 5 },
  peixeA: { n: 'Peixe assado', come: 34 }, carneA: { n: 'Carne assada', come: 45 }, milhoA: { n: 'Milho cozido', come: 24 }, mandiocaA: { n: 'Mandioca cozida', come: 26 }, omelete: { n: 'Omelete', come: 38 }, sopa: { n: 'Sopa de legumes', come: 50, bebe: 30 }, vitamina: { n: 'Vitamina de banana', come: 26, bebe: 40 }, tigela: { n: 'Açaí na tigela', come: 44, bebe: 20 }, salada: { n: 'Salada da horta', come: 40, bebe: 18 }, refogado: { n: 'Couve refogada', come: 34 }, ensopado: { n: 'Ensopado temperado', come: 62, bebe: 24 },
  av_bemtevi: { n: 'Bem-te-vi', ave: 'bemtevi' }, av_sabia: { n: 'Sabiá-laranjeira', ave: 'sabia' }, av_canario: { n: 'Canário-da-terra', ave: 'canario' }, av_sanhaco: { n: 'Sanhaço', ave: 'sanhaco' }, av_tiesangue: { n: 'Tiê-sangue', ave: 'tiesangue' }, av_beijaflor: { n: 'Beija-flor', ave: 'beijaflor' }, av_papagaio: { n: 'Papagaio', ave: 'papagaio' }, av_tucano: { n: 'Tucano', ave: 'tucano' }, av_arara: { n: 'Arara-canindé', ave: 'arara' }, av_araraV: { n: 'Arara-vermelha', ave: 'araraV' },
  arco: { n: 'Arco', fer: 1 }, flecha: { n: 'Flecha' },
  machado: { n: 'Machado', fer: 1 }, picareta: { n: 'Picareta', fer: 1 }, lanca: { n: 'Lança', fer: 1 }, vara: { n: 'Vara de pesca', fer: 1 }, machadoF: { n: 'Machado de ferro', fer: 1 }, lancaF: { n: 'Lança de ferro', fer: 1 }, colete: { n: 'Colete de couro', fer: 1 }
};
export const CRIAR = [ // b: precisa estar perto da bancada
  { k: 'machado', c: { madeira: 3, pedra: 2, fibra: 2 }, i: 'Corta árvores bem mais rápido' }, { k: 'picareta', c: { madeira: 3, pedra: 3, fibra: 2 }, i: 'Quebra pedra e tira ferro' },
  { k: 'lanca', c: { madeira: 3, pedra: 1, fibra: 2 }, i: 'Para se defender da onça e da raposa' }, { k: 'vara', c: { madeira: 2, fibra: 4 }, i: 'Pesca no mar e no lago' },
  { k: 'arco', c: { madeira: 3, fibra: 5 }, i: 'Atira de longe. Bom para caçar de cima da árvore' }, { k: 'flecha', q: 6, c: { madeira: 1, pedra: 1, fibra: 1 }, i: 'Faz 6 flechas de uma vez' },
  { k: 'machadoF', c: { madeira: 3, ferro: 4 }, i: 'Derruba árvore em dois golpes', b: 1 }, { k: 'lancaF', c: { madeira: 3, ferro: 4 }, i: 'O dobro do dano', b: 1 }, { k: 'colete', c: { couro: 3, fibra: 6 }, i: 'Mordidas doem metade', b: 1 }
];
export const RECEITAS = [
  { k: 'peixeA', c: { peixe: 1 } }, { k: 'carneA', c: { carne: 1 } }, { k: 'milhoA', c: { milho: 1 } }, { k: 'mandiocaA', c: { mandioca: 1 } },
  { k: 'omelete', c: { ovo: 2 }, f: 1 }, { k: 'sopa', c: { abobora: 1, tomate: 1, mandioca: 1 }, f: 1 }, { k: 'vitamina', c: { leite: 1, banana: 1 }, f: 1 }, { k: 'tigela', c: { acai: 2, banana: 1 }, f: 1 },
  { k: 'salada', c: { alface: 1, tomate: 1, cenoura: 1 } }, { k: 'refogado', c: { couve: 2, cebolinha: 1 }, f: 1 }, { k: 'ensopado', c: { carne: 1, cenoura: 1, cheiro: 1, mandioca: 1 }, f: 1 }
]; // f: só no fogão

/* coisas da natureza. hp = golpes com a mão */
export const NAT = {
  // sobe: altura do galho onde dá para ficar ao escalar
  arvore: { n: 'árvore', hp: 8, d: { madeira: 5, fibra: 1 }, s: .34, volta: 900, arv: 1, sobe: 3.1, copa: 5.9 }, arvore2: { n: 'árvore', hp: 10, d: { madeira: 7, semente: 1 }, s: .42, volta: 900, arv: 1, sobe: 4.5, copa: 7.9 },
  coqueiro: { n: 'coqueiro', s: .25, sobe: 3.6, copa: 4.6, fr: 'coco', q: 2, hp: 8, d: { madeira: 3 } }, bananeira: { n: 'bananeira', s: .25, fr: 'banana', q: 3 }, acaizeiro: { n: 'açaizeiro', s: .25, fr: 'acai', q: 3 },
  moita: { n: 'moita', s: .3, fr: 'frutinha', q: 3 }, capim: { n: 'capim', hp: 1, d: { fibra: 2 }, volta: 240, sem: 1 }, graveto: { n: 'gravetos', hp: 1, d: { madeira: 2 }, volta: 300, pega: 1 }, pedrinha: { n: 'pedras soltas', hp: 1, d: { pedra: 2 }, volta: 300, pega: 1 },
  rocha: { n: 'rocha', hp: 8, d: { pedra: 5 }, s: .6, volta: 700, min: 1 }, ferroN: { n: 'ferro', hp: 9, d: { ferro: 3, pedra: 1 }, s: .55, volta: 900, min: 1, pic: 1 }
};
export const FRUTA_VOLTA = 260;

/* peças: t = tipo (piso, borda, obj, planta, jangada) */
export const PECAS = {
  pisoM: { t: 'piso', n: 'Piso de tábua', cat: 0, c: { madeira: 1 } }, pisoP: { t: 'piso', n: 'Piso de pedra', cat: 0, c: { pedra: 2 } },
  paredeM: { t: 'borda', n: 'Parede de tábua', cat: 0, c: { madeira: 2 }, par: 1 }, janelaM: { t: 'borda', n: 'Janela de madeira', cat: 0, c: { madeira: 3 }, par: 1 }, portaM: { t: 'borda', n: 'Porta de madeira', cat: 0, c: { madeira: 4 }, par: 1, abre: 1 },
  paredeP: { t: 'borda', n: 'Parede rebocada', cat: 0, c: { pedra: 3 }, par: 1, alv: 1 }, janelaP: { t: 'borda', n: 'Janela com vidro', cat: 0, c: { pedra: 3, madeira: 1 }, par: 1, alv: 1 }, portaP: { t: 'borda', n: 'Porta pintada', cat: 0, c: { pedra: 2, madeira: 3 }, par: 1, alv: 1, abre: 1 },
  cama: { t: 'obj', n: 'Cama', cat: 1, w: 1, h: 2, s: 1, c: { madeira: 8, fibra: 8 }, i: 'Dormir e renascer aqui' }, bau: { t: 'obj', n: 'Baú', cat: 1, s: 1, c: { madeira: 8 }, i: 'Guarda as coisas de todos' }, fogao: { t: 'obj', n: 'Fogão a lenha', cat: 1, s: 1, luz: 3.2, c: { pedra: 14, madeira: 4 }, i: 'Cozinha todas as receitas' },
  bancada: { t: 'obj', n: 'Bancada', cat: 1, w: 2, s: 1, c: { madeira: 14, pedra: 4 }, i: 'Cria ferramentas de ferro' }, filtro: { t: 'obj', n: 'Filtro de barro', cat: 1, s: 1, c: { pedra: 8 }, i: 'Água fresca dentro de casa' }, roupa: { t: 'obj', n: 'Guarda-roupa', cat: 1, s: 1, c: { madeira: 12 }, i: 'Troca de roupa e visual' },
  mesa: { t: 'obj', n: 'Mesa', cat: 1, w: 2, s: 1, c: { madeira: 6 } }, cadeira: { t: 'obj', n: 'Cadeira', cat: 1, c: { madeira: 3 } }, sofa: { t: 'obj', n: 'Sofá', cat: 1, w: 2, s: 1, c: { madeira: 6, la: 3 } }, estante: { t: 'obj', n: 'Estante', cat: 1, s: 1, c: { madeira: 8 } }, tapete: { t: 'obj', n: 'Tapete', cat: 1, w: 2, h: 2, plano: 1, c: { la: 2 } }, lampiao: { t: 'obj', n: 'Lampião', cat: 1, luz: 4.5, c: { ferro: 1, fibra: 2 } }, vaso: { t: 'obj', n: 'Vaso de planta', cat: 1, c: { pedra: 2, semente: 1 } },
  fogueira: { t: 'obj', n: 'Fogueira', cat: 2, s: 1, luz: 6, fogo: 1, livre: 1, c: { madeira: 5, pedra: 3 }, i: 'Assa comida e espanta a onça' }, tocha: { t: 'obj', n: 'Tocha', cat: 2, luz: 4.5, fogo: 1, livre: 1, c: { madeira: 2, fibra: 2 }, i: 'Ilumina e espanta bicho' }, cerca: { t: 'borda', n: 'Cerca', cat: 2, livre: 1, c: { madeira: 1 } }, portao: { t: 'borda', n: 'Porteira', cat: 2, livre: 1, abre: 1, c: { madeira: 3 } },
  galinheiro: { t: 'obj', n: 'Galinheiro', cat: 2, w: 2, h: 2, s: 1, casa: ['galinha'], cabe: 8, c: { madeira: 18, fibra: 6 }, i: 'Feche a portinha de noite!' }, baia: { t: 'obj', n: 'Baia de porco', cat: 2, w: 3, h: 2, s: 1, casa: ['porco'], cabe: 5, c: { madeira: 22, fibra: 8 }, i: 'Porcos moram e se reproduzem' }, estabulo: { t: 'obj', n: 'Estábulo', cat: 2, w: 3, h: 2, s: 1, casa: ['cavalo', 'vaca'], cabe: 5, c: { madeira: 34, pedra: 6 }, i: 'Para cavalos e vacas' }, aprisco: { t: 'obj', n: 'Curral coberto', cat: 2, w: 3, h: 2, s: 1, casa: ['carneiro', 'cabra', 'coelho', 'capivara'], cabe: 8, c: { madeira: 22, fibra: 10 }, i: 'Carneiro, cabra, coelho e capivara' }, casinha: { t: 'obj', n: 'Casinha de cachorro', cat: 2, s: 1, casa: ['cachorro'], cabe: 3, c: { madeira: 10 }, i: 'O cachorro vigia em volta' },
  cocho: { t: 'obj', n: 'Cocho', cat: 2, w: 2, s: 1, c: { madeira: 8 }, i: 'Ponha comida: os bichos comem sozinhos' }, poco: { t: 'obj', n: 'Poço', cat: 2, s: 1, c: { pedra: 18, madeira: 6 }, i: 'Água à vontade' }, jangada: { t: 'jangada', n: 'Jangada', cat: 2, c: { madeira: 16, fibra: 10 }, i: 'Para chegar nas ilhotas. Coloque na água' },
  arapuca: { t: 'obj', n: 'Arapuca', cat: 2, livre: 1, isca: ['semente', 'milho', 'banana', 'frutinha', 'acai'], pega: ['bemtevi', 'sabia', 'canario', 'sanhaco', 'tiesangue', 'papagaio'], c: { madeira: 4, fibra: 2 }, i: 'Ponha isca e espere longe: pega passarinho' }, armadilha: { t: 'obj', n: 'Armadilha', cat: 2, livre: 1, s: 1, isca: ['cenoura', 'milho', 'alface', 'banana', 'mandioca', 'ovo'], pega: ['coelho', 'capivara', 'raposa', 'galinha'], c: { madeira: 8, fibra: 4 }, i: 'Ponha isca: pega coelho, raposa e capivara' }, gaiola: { t: 'obj', n: 'Gaiola', cat: 1, c: { madeira: 4, fibra: 4 }, i: 'Para o passarinho que você pegou' },
  canteiro: { t: 'piso', n: 'Canteiro', cat: 3, c: { madeira: 1 }, i: 'Terra adubada: a planta cresce mais rápido' },
  milho: { t: 'planta', n: 'Milho', cat: 3, c: { semente: 1 }, dur: 240, q: 3 }, tomate: { t: 'planta', n: 'Tomate', cat: 3, c: { semente: 1 }, dur: 200, q: 3 }, mandioca: { t: 'planta', n: 'Mandioca', cat: 3, c: { semente: 1 }, dur: 260, q: 3 }, abobora: { t: 'planta', n: 'Abóbora', cat: 3, c: { semente: 1 }, dur: 300, q: 2 },
  alface: { t: 'planta', n: 'Alface', cat: 3, c: { semente: 1 }, dur: 120, q: 2 }, couve: { t: 'planta', n: 'Couve', cat: 3, c: { semente: 1 }, dur: 160, q: 3 }, cebolinha: { t: 'planta', n: 'Cebolinha', cat: 3, c: { semente: 1 }, dur: 100, q: 3 }, cheiro: { t: 'planta', n: 'Cheiro-verde', cat: 3, c: { semente: 1 }, dur: 100, q: 3 }, cenoura: { t: 'planta', n: 'Cenoura', cat: 3, c: { semente: 1 }, dur: 170, q: 3 },
  // blocos: u = altura em degraus de meio metro
  bTijolo: { t: 'bloco', n: 'Tijolinho', cat: 4, u: 2, c: { pedra: 1 } }, bReboco: { t: 'bloco', n: 'Reboco branco', cat: 4, u: 2, c: { pedra: 1 } }, bBarro: { t: 'bloco', n: 'Barro (taipa)', cat: 4, u: 2, c: { pedra: 1 } }, bPedra: { t: 'bloco', n: 'Pedra', cat: 4, u: 2, c: { pedra: 1 } }, bMadeira: { t: 'bloco', n: 'Tábuas', cat: 4, u: 2, c: { madeira: 1 } }, bTora: { t: 'bloco', n: 'Toras', cat: 4, u: 2, gira: 1, c: { madeira: 1 } }, bVidro: { t: 'bloco', n: 'Vidro', cat: 4, u: 2, c: { pedra: 1 } }, meioT: { t: 'bloco', n: 'Meio tijolinho', cat: 4, u: 1, c: { pedra: 1 } }, laje: { t: 'bloco', n: 'Meio bloco de tábua', cat: 4, u: 1, c: { madeira: 1 } }, escada: { t: 'bloco', n: 'Degraus', cat: 4, u: 2, gira: 1, c: { madeira: 1 } }, pilar: { t: 'bloco', n: 'Pilar de tronco', cat: 4, u: 2, fino: 1, c: { madeira: 1 } },
  telhado: { t: 'bloco', n: 'Telhado pronto', cat: 5, u: 1, area: 1, telha: 1, c: { pedra: 1 }, i: 'Toque em Vários e cubra a casa: ele monta duas águas' }, telha: { t: 'bloco', n: 'Telha de barro', cat: 5, u: 1, gira: 1, telha: 1, c: { pedra: 1 }, i: 'Uma água, para montar do seu jeito' }, cume: { t: 'bloco', n: 'Cumeeira', cat: 5, u: 1, gira: 1, telha: 1, c: { pedra: 1 }, i: 'O topo do telhado' },
  pAcai: { t: 'planta', n: 'Açaí', cat: 3, arv: 'acaizeiro', c: { acai: 1, semente: 1 }, dur: 420, i: 'Dá fruto para sempre' }, pBanana: { t: 'planta', n: 'Bananeira', cat: 3, arv: 'bananeira', c: { banana: 1, semente: 1 }, dur: 380, i: 'Dá fruto para sempre' }, pCoco: { t: 'planta', n: 'Coqueiro', cat: 3, arv: 'coqueiro', c: { coco: 1, semente: 1 }, dur: 420, i: 'Dá fruto para sempre' }
};
export const CATS = ['Casa', 'Móveis', 'Quintal', 'Plantar', 'Blocos', 'Telhado'], ORDEM = [0, 4, 5, 1, 2, 3];

/* bichos. come = o que aceita; prod = [item, segundos]; v = velocidade; hp = vida */
export const BICHOS = {
  galinha: { n: 'Galinha', v: 1.5, hp: 8, come: ['milho', 'semente'], prod: ['ovo', 150], casa: 1, cria: 3, qt: { carne: 1 } }, porco: { n: 'Porco', v: 1.3, hp: 50, come: ['mandioca', 'abobora', 'milho'], cria: 2, qt: { carne: 4, couro: 1 } }, carneiro: { n: 'Carneiro', v: 1.3, hp: 40, come: ['fibra', 'milho'], prod: ['la', 260], cria: 1, qt: { carne: 3, la: 1 } },
  cabra: { n: 'Cabra', v: 1.7, hp: 40, come: ['fibra', 'milho'], prod: ['leite', 240], cria: 1, qt: { carne: 3, couro: 1 } }, vaca: { n: 'Vaca', v: 1, hp: 90, come: ['fibra', 'milho'], prod: ['leite', 170], cria: 1, qt: { carne: 6, couro: 2 } }, cavalo: { n: 'Cavalo', v: 2.6, hp: 90, come: ['milho', 'fibra'], monta: 8.6, cria: 1, qt: { carne: 4, couro: 2 } },
  cachorro: { n: 'Cachorro', v: 3, hp: 60, come: ['carne', 'peixe', 'carneA', 'peixeA'], cria: 2, qt: { couro: 1 } }, coelho: { n: 'Coelho', v: 3.4, hp: 10, medo: 1, come: ['milho', 'tomate', 'fibra'], cria: 3, qt: { carne: 1, couro: 1 } }, capivara: { n: 'Capivara', v: 1.4, hp: 45, come: ['fibra', 'milho', 'abobora'], cria: 2, qt: { carne: 3, couro: 1 } },
  onca: { n: 'Onça', v: 2, corre: 5.1, hp: 110, dano: 9, mau: 1, qt: { couro: 3, carne: 3 } }, raposa: { n: 'Raposa', v: 2.4, corre: 4.8, hp: 36, dano: 5, mau: 1, qt: { couro: 1, carne: 1 } }, macaco: { n: 'Macaco', v: 2.4, corre: 5.2, hp: 24, dano: 2, mau: 1, qt: { carne: 1 } }, bemtevi: { n: 'Bem-te-vi', v: 4, hp: 6, voa: 1, ave: 1, qt: { carne: 1 } }, sabia: { n: 'Sabiá-laranjeira', v: 4, hp: 6, voa: 1, ave: 1, qt: { carne: 1 } }, canario: { n: 'Canário-da-terra', v: 4, hp: 6, voa: 1, ave: 1, qt: { carne: 1 } }, sanhaco: { n: 'Sanhaço', v: 4, hp: 6, voa: 1, ave: 1, qt: { carne: 1 } }, tiesangue: { n: 'Tiê-sangue', v: 4, hp: 6, voa: 1, ave: 1, qt: { carne: 1 } }, beijaflor: { n: 'Beija-flor', v: 4, hp: 6, voa: 1, ave: 1, qt: { carne: 1 } }, papagaio: { n: 'Papagaio', v: 3.4, hp: 6, voa: 1, ave: 2, qt: { carne: 1 } }, tucano: { n: 'Tucano', v: 3.4, hp: 6, voa: 1, ave: 2, qt: { carne: 1 } }, arara: { n: 'Arara-canindé', v: 3.4, hp: 6, voa: 1, ave: 2, qt: { carne: 1 } }, araraV: { n: 'Arara-vermelha', v: 3.4, hp: 6, voa: 1, ave: 2, qt: { carne: 1 } },
  // só atacam se forem atacados
  jacare: { n: 'Jacaré', v: 1, corre: 4.4, hp: 120, dano: 12, agua: 1, qt: { carne: 4, couro: 4 } }, sucuri: { n: 'Sucuri', v: .9, corre: 3.6, hp: 80, dano: 7, agua: 1, qt: { carne: 3, couro: 3 } }, piranha: { n: 'Piranha', v: 1.6, corre: 4.6, hp: 6, dano: 3, agua: 1, qt: { peixe: 1 } }, caranguejo: { n: 'Caranguejo', v: 1.6, hp: 5, qt: { carne: 1 } }
};
export const CRESCE = 420; // segundos para o filhote virar adulto
export const PROVOCA = ['Tá olhando o quê?', 'Uh uh! Essa ilha é minha!', 'Passa essa fruta aí!', 'Corre não, medroso!', 'Quero ver me pegar!', 'Tu nem sabe subir em árvore!'];
export const FRASES = ['Vem cá!', 'Socorro!', 'Olha a onça!', 'Bora construir!', 'Me espera!', 'Valeu!', 'Fecha o galinheiro!', 'Partiu!'];

/* [contador, quantidade, texto, prêmio] */
export const MISSOES = [
  ['madeira', 8, 'Junte 8 madeiras. Tem graveto pela praia', { fibra: 4 }], ['pedra', 6, 'Junte 6 pedras soltas', { fibra: 4 }], ['cr_machado', 1, 'Crie um machado (botão ••• na barra, aba Criar)', { banana: 3 }], ['b_fogueira', 1, 'Monte uma fogueira antes da noite', { peixe: 2 }], ['bebeu', 1, 'Beba água no lago', { coco: 2 }], ['b_piso', 12, 'Comece a casa: ponha 12 pisos', { madeira: 10 }],
  ['casa', 1, 'Feche a casa com paredes e uma porta. O telhado sobe sozinho', { madeira: 20, fibra: 10 }], ['b_cama', 1, 'Ponha uma cama dentro de casa', { semente: 6 }], ['b_planta', 6, 'Plante 6 sementes', { milho: 6 }], ['cr_lanca', 1, 'Crie uma lança. A onça vive na floresta', { carneA: 2 }], ['doma', 1, 'Dome um bicho: dê comida 3 vezes', { milho: 6 }], ['b_galinheiro', 1, 'Construa um galinheiro', { madeira: 10 }],
  ['ovo', 5, 'Pegue 5 ovos', { la: 3 }], ['b_bau', 1, 'Ponha um baú em casa', { ferro: 2 }], ['b_fogao', 1, 'Construa um fogão a lenha', { tomate: 4, mandioca: 4, abobora: 2 }], ['cozinhou', 5, 'Cozinhe 5 comidas', { semente: 10 }], ['nasceu', 1, 'Faça nascer um filhote', { milho: 10 }], ['doma_cavalo', 1, 'Dome um cavalo e monte nele', { ferro: 4 }],
  ['ilhota', 1, 'Vá de jangada até uma ilhota', { ferro: 6 }], ['m_raposa', 1, 'Espante ou vença uma raposa', { couro: 2 }], ['m_onca', 1, 'Vença uma onça', { ferro: 8, couro: 3 }], ['b_piso', 60, 'Aumente a casa até 60 pisos', { la: 10, ferro: 6 }]
];
export const PELES = ['#f0c6a0', '#dba57a', '#c08556', '#9a6239', '#744528', '#4c2d1b'], CABELOS = ['#1f1512', '#40281a', '#7a4a26', '#c9953a', '#8f3a1e', '#8d8d8d'], ROUPAS = ['#2f6f78', '#b8402c', '#d9a02c', '#33508f', '#4f8237', '#754087', '#e6e2d6', '#2c2b33', '#d0708f'];
export const ESTILOS = ['Curto', 'Cacheado', 'Comprido', 'Rabo de cavalo', 'Careca'], CHAPEUS = ['Nenhum', 'Chapéu de palha', 'Boné'], CORPOS = ['Adulto', 'Criança'];
