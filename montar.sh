#!/bin/sh
# junta os arquivos de src/ em um único index.html
python3 - <<'P'
import glob
js='\n'.join(open(f,encoding='utf8').read() for f in sorted(glob.glob('src/*.js')))
h=open('src/pagina.html',encoding='utf8').read().replace('/*JOGO*/',js)
open('index.html','w',encoding='utf8').write(h); open('/dev/null','w').write(js)
P
