# Irmãos

Jogo cooperativo de mundo aberto em pixel art, inspirado em Marabá (PA). Roda no navegador do celular, da TV e do computador.

## Colocar no ar de graça (GitHub Pages)
1. Crie um repositório **público** e envie estes arquivos.
2. Abra **Settings > Pages**.
3. Em **Source**, escolha **Deploy from a branch**, depois **main** e **/ (root)**. Salve.
4. Em alguns minutos o jogo abre em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Jogar juntos
Um aparelho toca em **Criar sala e jogar**. O outro toca em **Entrar com código** e digita os 6 números que aparecem no alto da tela.

## Como o código está organizado
- `index.html`: o jogo pronto. É o único arquivo que o site precisa.
- `src/1_arte.js`: desenhos (personagens, casas, bichos, veículos).
- `src/2_mundo.js`: mapa, bairros, rios, NPCs, custos das construções e preços.
- `src/3_rede.js`: ligação entre os aparelhos (MQTT público e WebRTC).
- `src/4_jogo.js`: regras, missões, bichos, veículos e desenho da tela.
- `src/5_tela.js`: menus, controles e sons.
- `src/pagina.html`: estrutura e estilos.

Depois de mudar algo em `src/`, rode `sh montar.sh` para gerar o `index.html` de novo.

Cuidados: o código precisa funcionar em TVs antigas. Não use sintaxe mais nova que ES2017 (`?.`, `??`, `catch` sem parâmetro) nem `gap` em flexbox. As mensagens da sala passam por servidores públicos: não envie dados pessoais.
