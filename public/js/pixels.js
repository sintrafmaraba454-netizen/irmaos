/* Ícones em pixel desenhados para o jogo: cada letra é uma cor. */
const COR = { X: '#17130f', W: '#ffffff', R: '#d9352b', r: '#8f1d1c', L: '#ff9a8a', O: '#b8703a', o: '#7c4522', C: '#e0a066', B: '#3f9fe0', b: '#2467a8', K: '#b9e4ff', S: '#cfd6dc', s: '#8b959e', M: '#8a5a30', m: '#5f3b1e', G: '#e0b040', P: '#e2ab80', p: '#b87d54', D: '#4a443b', d: '#332e28', N: '#f3ead6' };
const DES = {
  vida: ['.XXX.XXX.', 'XRRRXRRRX', 'XRLRRRRrX', 'XRRRRRRrX', 'XRRRRRrrX', '.XRRRrrX.', '..XRrrX..', '...XrX...', '....X....'],
  fome: ['.....XXX.', '...XXOOCX', '..XOOOCCX', '..XOOOOOX', '..XoOOOX.', '..XooXX..', '.XNXX....', 'XNNX.....', '.XX......'],
  sede: ['....X....', '...XKX...', '...XBX...', '..XBBBX..', '.XBKBBBX.', '.XBKBBbX.', '.XBBBBbX.', '..XBbbX..', '...XXX...'],
  espada: ['.........XXX', '........XSWX', '.......XSWSX', '......XSWSX.', '.....XSWSX..', '.XX.XSWSX...', '.XGXSWSX....', '..XGXSX.....', '..XGGX......', '.XMXXGX.....', 'XMmX.XX.....', 'XXX.........'],
  machado: ['...XXXX.....', '..XSSSSXXX..', '.XSSSSsXMMX.', 'XSWSSssMMX..', 'XSWSssXMMsX.', 'XSSssXMMXsX.', '.XXXXMMX.XX.', '...XMMX.....', '..XMMX......', '.XMMX.......', 'XMmX........', '.XX.........'],
  picareta: ['...XXXXXX...', '..XSWSSSSX..', '..XXXXsMMsX.', '......XMMsX.', '.....XMMXsSX', '....XMMX.XSX', '...XMMX..XSX', '..XMMX...XSX', '.XMMX....XsX', 'XMmX......X.', 'XmX.........', '.X..........'],
  enxada: ['......XXXXX.', '.....XSSSSSX', '......XXXsSX', '......XMXXsX', '.....XMMX.X.', '....XMMX....', '...XMMX.....', '..XMMX......', '.XMMX.......', 'XMMX........', 'XmX.........', '.X..........'],
  pa: ['.......XXXX.', '......XSWSSX', '.....XSWSSSX', '.....XSSSSsX', '.....XXSSsX.', '....XMMXXX..', '...XMMX.....', '..XMMX......', '.XMMX.......', 'XXMX........', 'XGXX........', '.XX.........'],
  arco: ['....XXX.....', '..XXMMMXX...', '.XMMXXXWXX..', '.XMX..XWXX..', 'XMX....XWX..', 'XMX.XXXXWXXX', 'XMXXSWMMWMMX', 'XMX.XXXXWXXX', 'XMX....XWX..', '.XMX..XWX...', '.XMMXXWX....', '..XXMMXX....', '....XX......'],
  lanca: ['........XXXX', '.......XSWSX', '.......XSSWX', '.......XsSSX', '......XMXXX.', '.....XMX....', '....XMX.....', '...XMX......', '..XMX.......', '.XMX........', 'XmX.........', '.X..........'],
  vara: ['.........XX.', '........XMWX', '.......XMXWX', '......XMX.WX', '.....XMX..W.', '....XMX...W.', '...XMX....W.', '..XMX.....W.', '.XMX.....XRX', 'XmX......XWX', 'XX........X.'],
  motosserra: ['...........XX', '.........XXSX', '........XSsX.', '.......XsSX..', '.XXX..XSsX...', 'XRRRXXsSX....', 'XRLRRXSX.....', 'XRRRRRX......', 'XXRRRRX......', 'XDXXRRX......', 'XDX.XXX......', '.XXXX........'].map(l => l.slice(0, 13)),
  rocadeira: ['XXX..........', 'XRRX.........', 'XRRRX........', '.XRXMX.......', '..XXDMX......', '....XXMX.....', '......XMX....', '.......XMX...', '........XMX..', '......XXXXXX.', '.....XSWSsSsX', '......XXXXXX.'],
  colete: ['.XXX....XXX.', 'XOOOXXXXOOOX', 'XOOOOOOOOOOX', 'XOCOOooOOCOX', '.XXOOooOOXX.', '..XOOooOOX..', '..XOCooCOX..', '..XOOooOOX..', '..XOOooOOX..', '..XXXXXXXX..'],
  mao: ['....XX......', '...XPPXXX...', '...XPPPPPXX.', '...XPPPPPPPX', '.XXXPPPPPPPX', 'XPPXPPPPPPPX', 'XPPPPPPPPPpX', '.XPPPPPPPPpX', '..XPPPPPPpX.', '...XPPPPpX..', '...XppppX...', '...XXXXXX...'],
  pulo: ['.....XX.....', '....XWWX....', '...XWWWWX...', '..XWWWWWWX..', '.XWWWWWWWWX.', 'XXXXWWWWXXXX', '...XWWWWX...', '...XWWWWX...', '...XXXXXX...', '............', '..XXXXXXXX..', '..XWWWWWWX..', '..XXXXXXXX..'],
  vazio: ['XXX.....XXX', 'XRRX...XRRX', 'XRRRX.XRRRX', '.XRRRXRRRX.', '..XRRRRRX..', '...XRRRX...', '..XRRRRRX..', '.XRRRXRRRX.', 'XRRRX.XRRRX', 'XRRX...XRRX', 'XXX.....XXX'],
  asa: ['..........XX.', '.......XXXWX.', '.....XXWWWWX.', '...XXWWWWWX..', '..XWWWWWWWX..', '.XWWWNNWWX...', 'XWWNNNNWWX...', 'XWNNXXNWX....', 'XXXX..XX.....'],
  espingarda: ['..........XX', '.........XSX', '........XSsX', '.......XSsX.', '......XSsX..', '.....XSsX...', '....XMsX....', '...XMMX.....', '..XMMDX.....', '.XMMXXX.....', 'XMMX........', 'XXX.........'],
  seta: ['.....XX.....', '....XWWX....', '...XWWWWX...', '..XWWWWWWX..', '.XWWWWWWWWX.', 'XWWWWWWWWWWX', 'XXXXWWWWXXXX', '...XWWWWX...', '...XWWWWX...', '...XWWWWX...', '...XXXXXX...'],
  corre: ['.XX...XX....', 'XWWX.XWWX...', '.XWWX.XWWX..', '..XWWX.XWWX.', '...XWWX.XWWX', '..XWWX.XWWX.', '.XWWX.XWWX..', 'XWWX.XWWX...', '.XX...XX....'],
  pausa: ['XXXX..XXXX', 'XWWX..XWWX', 'XWWX..XWWX', 'XWWX..XWWX', 'XWWX..XWWX', 'XWWX..XWWX', 'XWWX..XWWX', 'XXXX..XXXX'],
  fala: ['.XXXXXXXXXX.', 'XWWWWWWWWWWX', 'XWXXWXXWXXWX', 'XWXXWXXWXXWX', 'XWWWWWWWWWWX', '.XXXWWXXXXX.', '...XWX......', '...XX.......'],
  gira: ['....XXXX....', '..XXWWWWXX..', '.XWWXXXXWWX.', 'XWWX....XWWX', 'XWX......XWX', 'XXX..XXXXXWX', '.....XWWWWWX', '......XWWWX.', 'XWX....XWX..', 'XWWX....X...', '.XWWXXXXX...', '..XXWWWWX...', '....XXXXX...'],
  estilingue: ['.XX......XX.', 'XMMX....XMMX', 'XMMGGGGGGMMX', 'XMMX.XX.XMMX', '.XMMXSsXMMX.', '..XMMXXMMX..', '...XMMMMX...', '....XMMX....', '....XMMX....', '....XMMX....', '....XmmX....', '.....XX.....'],
  alvo: ['.....XX.....', '....XWWX....', '.....XX.....', '...XXXXXX...', '.X.XSSSSX.X.', 'XWXXSBBSXXWX', 'XWXXSBBSXXWX', '.X.XSSSSX.X.', '...XXXXXX...', '.....XX.....', '....XWWX....', '.....XX.....'],
  laco: ['...XXXXXX...', '..XCCCCCCX..', '.XCXXXXXXCX.', 'XCX......XCX', 'XCX......XCX', 'XCX......XCX', '.XCXXXXXXCX.', '..XCCCCCOX..', '...XXXXXOX..', '.......XCX..', '......XCX...', '.....XXX....'],
  piao: ['.....XX.....', '....XMMX....', '...XGGGGX...', '..XRRRRRRX..', '..XWWWWWWX..', '..XBBBBBBX..', '...XMMMMX...', '...XMMMmX...', '....XMmX....', '.....XX.....', '.....SS.....', '.....s......'],
  mic: ['....XXX....', '...XWWWX...', '...XWWWX...', '...XWWWX...', '.X.XWWWX.X.', '.X.XWWWX.X.', '.X..XXX..X.', '..X.....X..', '...XXXXX...', '.....X.....', '...XXXXX...'],
  obra: ['..XXXXXXX...', '.XSSSSSSSX..', 'XSSWSSSSssX.', 'XssssssssX..', '.XXXXMMXX...', '....XMMX....', '....XMMX....', '....XMMX....', '....XMMX....', '....XmmX....', '.....XX.....'],
  ar: ['..XXXX..', '.XKKKbX.', 'XKWWKKbX', 'XKWKKKbX', 'XKKKKKbX', 'XbKKKbbX', '.XbbbbX.', '..XXXX..'],
  mais: ['XXX.XXX.XXX', 'XWX.XWX.XWX', 'XXX.XXX.XXX']
};
for (const k of ['machado', 'lanca']) DES[k + 'F'] = DES[k].map(l => l.replace(/s/g, 'b').replace(/S/g, 'K')); export const temPix = k => !!DES[k];
const feito = {}; export function pix(n, modo = 0) { // modo 0 cheio, 1 metade, 2 vazio
  const k = n + modo; if (feito[k]) return feito[k]; const d = DES[n], c = document.createElement('canvas'), w = d[0].length; c.width = w; c.height = d.length; const g = c.getContext('2d'); d.forEach((l, y) => [...l].forEach((q, x) => { if (q === '.') return; const oco = modo === 2 || (modo === 1 && (n === 'vida' ? x > w / 2 - .6 : n === 'fome' ? x < w / 2 - .4 : y < 4)); g.fillStyle = q === 'X' || !oco ? COR[q] : (x + y) % 5 ? COR.D : COR.d; g.fillRect(x, y, 1, 1); })); return feito[k] = c.toDataURL();
}
