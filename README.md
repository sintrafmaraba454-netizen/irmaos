# Sobreviva

Jogo de sobrevivência em 3D para celular, para até 8 pessoas na mesma ilha. Construa a casa peça por peça, plante, dome e crie bichos e se defenda da onça, da raposa e dos macacos.

## Hospedagem
Roda de graça no Cloudflare Workers. O servidor das salas é o `worker.js` (Durable Object); o jogo fica em `public/`. O nome do Worker no painel precisa ser `sobreviva`, igual ao do `wrangler.jsonc`. Cada envio para a branch `main` publica de novo. Não há etapa de build.

## Onde mexer
- `public/js/config.js`: itens, custos, receitas, bichos e missões. É o melhor lugar para ajustes.
- `public/js/mundo.js`: relevo da ilha, colisão, regras de onde construir e cálculo dos cômodos fechados.
- `public/js/modelos.js`: modelos 3D e texturas, feitos por código.
- `public/js/bichos.js`: bichos e mãos, esculpidos como massa única, com pelo e articulações.
- `public/js/cena.js`: luz, céu, água, terreno, telhados, câmera em primeira pessoa e de cima.
- `public/js/agua.js`, `novos.js` e `fauna.js`: água e céu, modelos novos, pássaros e bichos da água.
- `public/tex/`: fotos de chão, casca e folhas (licenças em `LICENCA.txt`).
- `public/js/jogo.js`: regras, comportamento dos bichos e mensagens entre os celulares.
- `public/js/pixels.js`: ícones em pixel dos botões, corações e ferramentas.
- `public/js/tela.js`: menus, toque, modo construção e carregamento.
- `public/js/three.min.js`: biblioteca three.js 0.188.0 (não editar).

## Como funciona o multijogador
Um celular da sala (o "dono") calcula o mundo e confere as ações; os outros enviam pedidos. Se ele sai, o servidor escolhe outro. O mundo é salvo no servidor e nos celulares.

## Testar no computador
`npm install`, depois `npm run dev`, e abra `http://localhost:8787/?pc=1` (WASD anda, espaço pula, F ataca, E usa, 1 a 9 escolhe o item, B constrói, I abre a mochila).

A versão antiga, inspirada em Marabá, está na branch `irmaos-antigo`.
