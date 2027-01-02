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
- `public/js/agua.js`: céu e água (reflexo, transparência, espuma, vista de baixo) e cardumes que só enfeitam.
- `public/js/novos.js`: modelos de pássaros, bichos da água, peixes, algas, blocos, telhas, armadilhas, arco e hortaliças.
- `public/js/fauna.js`: comportamento de pássaros, jacaré, sucuri, piranha e armadilhas.
- `public/tex/`: fotos de chão, casca e folhas, com a licença em `LICENCA.txt`. São carregadas antes dos modelos.
- `public/js/jogo.js`: regras, comportamento dos bichos e mensagens entre os celulares.
- `public/js/estrada.js`: estradas, trilhas, enxada, pá e terreno mexido.
- `public/js/queda.js`: árvore que racha, tomba e esmaga (casa, móveis, bichos, pessoas). Só o dono da sala decide o que quebrou; todos desenham a queda. `NAT[..].tomba` marca quem cai e `peq` quem se arranca com a mão.
- `public/js/som.js`: motor de som. `som(k)` toca aqui, `em(k,x,z)` toca no lugar, `laco(k,volume)` é som contínuo. Gravações em `public/som/`, com a licença e os créditos em `LICENCA.txt` (três são CC BY: manter o crédito).
- `public/js/ambiente.js`: passos por tipo de chão, vozes dos bichos, mar, vento, noite, fogo e motores.
- `public/js/controle.js`: controle de PS4 e parecidos (Gamepad API), quadro amarelo que anda nos menus, construção pelo controle e setas do controle remoto.
- `public/js/gestos.js`: gestos com animação, sofá e rede, livros, coisas no chão (`S.cai`) e modelos da tela, bebedouro, parada e brinquedos.
- `public/js/piscina.js`: água da piscina.
- `public/js/onibus.js`: outras vilas, paradas, ônibus e passageiros.
- `public/js/fazenda.js`: laço, bicho amarrado, terra arada, irrigação e formigas.
- `public/js/pixels.js`: ícones em pixel dos botões, corações e ferramentas.
- `public/js/tela.js`: menus, alavanca que aparece onde toca, botões, barra de 9 itens, modo construção (mira parada no meio, arrastar move a tela, botão Colocar) e carregamento. A tela fica sempre deitada: em pé, `cena.js` (`ajusta`) gira o `body`; use `C.ponto(toque)` para converter coordenadas.
- `public/js/three.min.js`: biblioteca three.js 0.188.0 (não editar).

## Como funciona o multijogador
Um celular da sala (o "dono") calcula o mundo e confere as ações; os outros enviam pedidos. Se ele sai, o servidor escolhe outro. O mundo é salvo no servidor e nos celulares.

## Altura e blocos
`eu.py` é a altura dos pés no mundo (`corpo()` em `jogo.js` cuida de queda, degrau, nado e escalada). Blocos ficam em `M.S.blo[coluna] = [[nível, tipo, giro]]`, com níveis de meio metro a partir de `CHAO`. `M.S.lg` diz se o lago é grande (1) ou pequeno (0, ilhas antigas com construção na beira).

## Mapa grande
O mundo tem `W = 512` blocos. Até `W1 = 320` é a terra da versão anterior, que não pode mudar de relevo; depois do canal vem a terra nova (`altC`, `costaC`, `mataC`, `CURSOSC`, `MORROSC`, leste e sul). A ilha antiga (`W0 = 128`) fica no canto noroeste, com as mesmas coordenadas e o mesmo relevo (`altV`, `costaV`, `mataV`); a terra firme amazônica é `altN`, `costaN`, `mataN`, mais `rio()`, `MORROS`, `CURSOS` e `LAGOA`. Não mude as funções `...V`: há casas salvas em cima delas. `migra(S)` renumera mundos salvos com 128 ou 320 de largura (`S.w`, `S.v = 2`; o celular guarda uma cópia em `sv_antes_`). `doce(x, z)` diz se a água é doce. O terreno é desenhado em ladrilhos de 32 m (`lad` em `cena.js`), a natureza fica em `natT[ladrilho]` e as árvores têm três modelos: completo, `L` e `LL` (bem longe). Os bichos soltos nascem em volta das pessoas (`povoa`).

`fechada(x, z)` diz onde a mata é densa; `escuro` em `cena.js` baixa a luz e aproxima a neblina ali. O cliente manda `&w=512` ao entrar: o `worker.js` guarda o tamanho da ilha em `W`, faz uma cópia em `antes` quando ela cresce e recusa quem está com o jogo antigo aberto. Se `W` mudar de novo, mude também em `rede.js`.

## Cidade e estradas prontas
- `cidade.js`: `VIASM` são os trechos que já vêm em toda ilha, com pontes e `ROTATORIAS`. Viram `M.S.vias['m' + n]`, então podem ser tirados e emendados como os outros (sem devolver material). `MALHA.assenta` alisa o terreno deles dentro de `geraIlha`. `S.cid = {v, x}`: `x` são os trechos que ficaram de fora porque passariam em cima de construções da ilha antiga (`foraDe`). Se o relevo mudar, as alturas das pontes precisam ser refeitas. `LOTES`, `CALCADAS`, `POSTES`, `bairro()`.
- `prontas.js`: casas, banco e hospital são plantas que viram peças comuns (dá para mudar depois). `encaixa()` prende no lote, de frente para a rua. Giro `r`: 0 sul, 1 oeste, 2 norte, 3 leste; o do comércio é o contrário, `(4 - r) & 3`. `S.bco[pessoa]` é o cofre do banco.
- `modcidade.js`: calçada, postes com luz, placas dos lotes e móveis do banco e do hospital.

## Paredes no chão
Parede pode ficar em qualquer chão, com ou sem piso: `yPar(x, z, o)` dá a altura do pé dela. Piso em terreno torto é nivelado antes (`acertaChao` em `jogo.js`).

## Moradores
`moradores.js`: `M.S.mor[id]` (id começa com `np`) é quem mora na ilha; `MOR[id]` é o que aparece. Só o dono da sala roda `simNp`, e os outros recebem `mo`. `FAZ` tem uma função por atividade (passeia, dorme, pesca, loja, cria, casa, carro, mesa, segue), que devolve true quando acaba; `MORADORES` em `config.js` diz o peso de cada uma. `rota()` é o caminho a pé em casas de 2 m, `ruas()` e `viagem()` o caminho do carro pela mão direita. A casa é uma planta de `prontas.js` posta peça por peça (`ob.p` é onde parou). Quem dirige aparece em `car.by` com o id `np...`.
Velhinhos: a mesa só deles tem `e.ho = 'vl'` e roda em `mesasNp` (`jogos.js`); quando uma pessoa senta (`assume`), ela manda na partida e os velhinhos jogam por `pensa()`.
Bicho domado não passa fome (`A.f` fica em 80 ou mais) e o botão de dar comida só aparece com a comida na mão.

## Buraco seco
`vejaSecos()` em `mundo.js` marca em `seco` os cantos cavados abaixo do nível da água que não encostam em água de verdade; `enxuto(x, z)` e `molhado(x, z)` respondem se ali tem água. Quem testar `alt < 0` para saber se é água precisa olhar `enxuto` também. `M.S.sol[casa] = 3` é a terra mexida, marrom (`revira` em `carros.js`).

## Fogo e cama
`fogo.js`: o isqueiro manda `queima`, o dono da sala avisa `fogo` a todos e, no fim, tira o que queimou (`some`). `mede()` diz o que pode queimar e o tamanho da chama; só o mato passa fogo adiante. Bichos, moradores e o prédio do comércio não queimam. `apaga` usa o balde cheio.
`semParede()` em `mundo.js` procura uma casa sem atravessar parede; `aoLado(cama)` é onde a pessoa levanta. Os moradores usam o mesmo para ir da porta até a cama.

## Estradas e terreno
`public/js/estrada.js`. `M.S.vias[id] = [tipo, largura, x1, z1, x2, z2, giro]` (1 trilha, 2 terra, 3 asfalto, 4 ponte de concreto, com a altura das pontas em `v[7]` e `v[8]`; `giro` é quanto o rumo vira, 0 é reta). `medeVia`, `ponto` e `dist` tratam reta e curva; `tracado()` liga uma ponta a outra com um ou dois arcos e `pontaPerto()` acha a ponta para grudar, `M.S.sol[casa]` (1 capinada, 2 arada) e `M.S.tr[canto]` (altura nova, por cima de `relB`). `pinta()` transforma tudo na textura `tinta`, lida pelo chão em `cena.js`; `viaC[casa]` diz o tipo de via. `nivela()` alisa o terreno da estrada, `cava()` é a pá e `aplaina()` o terreno plano. A `ponte` é um bloco no nível -1. `ponteRio` é a de concreto: `miraRio()` em `tela.js` acha a outra margem e manda `ponteC`; `ponte.js` desenha pista, mureta, pilares e cabeceiras; `PONTE`, `tabu()` (altura do tabuleiro) e `batePonte()` em `mundo.js` cuidam de andar em cima e passar embaixo.

## Onças e macacos
Em `jogo.js`: `onca()` (sozinha ou mãe, `b.fm` = filhotes, `b.toca`), `filhote()` (`b.mae`), `oncaArvore()` e `macacoArvore()` (fases em `b.fase`, árvore em `b.arv`, altura em `b.y`). As tocas saem de `fazTocas()` em `mundo.js`; a da ilha antiga some se já houver construção perto (`tocaLivre`). `b.ge` é o gesto (1 coçar, 2 bocejar, 3 deitar, 4 deitar no galho, 5 escalar, 6 pular), vai na mensagem `an` e vira o atributo `gest` no programa de luz de `bichos.js`. `M.S.un[casa]` guarda as árvores com marca de unha. `NAT.arvore2.galho` é o galho grosso onde a onça deita: se mudar o modelo, mude junto.

## Peças que se emendam
`montaPecas` em `cena.js` junta janelas vizinhas (`janelaM1..3`), blocos de vidro (`vidro()`) e toras (`tora()`: tronco só nas faces livres). Nada disso é salvo: é decidido na hora de desenhar. Peças com `telha` não precisam de apoio. `tiraV` tira várias de uma vez.

## Modos
`M.S.modo` é `'c'` no criativo (vale para a ilha toda; `livre()` em `jogo.js`). No criativo `inv()` devolve tudo liberado e a mochila da sobrevivência fica parada em `M.S.inv`.

## Modo TV
`C.tv.v` liga sozinho em TV Android (ou com `?tv=1`): tela em escala (`T.s`, altura de 540). `html.ctl` mostra as etiquetas dos botões do controle. Em `controle.js`, a faixa `#ctl` (`legenda()`) diz o que cada botão faz agora. Construindo: R2 coloca, L2 segurado mostra e solto tira (`obra.l2`), triângulo abre `pecas()` (peças e opções em uma tela), setas giram e trocam a vista. As teclas do controle clicam nos botões de `#obraB`, que ficam escondidos: se mudar o nome de um deles, mude lá também. Botão com a classe `foca` começa marcado no menu.

## Gráfico leve
`C.tv.l`: 0 bonito, 1 a 3 leve (3 é o mínimo). Nos níveis leves `leve.js` troca os programas de luz do three.js por um simples (luz por vértice, cor aproximada); `tempo.leve` avisa os materiais. A TV começa no leve e desce sozinha se continuar lenta (`mede()`), guardando em `sv_nivel` o nível que ficou; na TV aparece um medidor (`#medidor`); no celular a troca é em Pausa, Gráfico. As distâncias ficam em `NV` (`cena.js`). No leve: 540p, 30 quadros por segundo, sem sombra, chão e água simples (`CHAO_LEVE`, `MARL`) e modelos reduzidos por `alivia()`.

## Aplicativo da TV
`app-tv/` é um aplicativo Android pequeno que só abre o site em tela cheia (`?tv=1`), com ícone na tela inicial da TV. `app-tv/monta.sh` gera `public/tv.apk`. Como o jogo vem do site, só é preciso montar de novo se mudar o próprio aplicativo ou o endereço. A chave de assinatura não fica no repositório. `window.svVolta()` em `tela.js` atende o botão Voltar.

## Veículos
`modcarros.js` tem os modelos e as medidas (`VEI`); `carros.js` tem direção, marchas, molas, reboque, carga, escavadeira, câmera e painel. `M.S.car[id] = {k, x, z, r, c cor, by motorista, ps carona, f luzes, cg carga, an bichos, rb reboque preso em, tc terra, ba báscula, ar braço}`. Quem dirige calcula o próprio carro e manda `{t:'ca'}` dez vezes por segundo; o resto passa por `pede()` e `ageCarro`. `carros.js` não importa `jogo.js`: recebe o que precisa pelo objeto `K`. `CARB.f` em `mundo.js` é a colisão. A escavadeira usa `monte()` de `estrada.js`. Os motores são sons calculados (`fazLacos` em `som.js`). Nada de marcas reais nos modelos. `bascula()` e `escavar()` fazem tudo com um toque, e `acaoVeiculo()` é o que o ✕ do controle faz em cada veículo. Segurar o freio parado engata a ré; a seta liga sozinha com o volante; `senta()` tira o chapéu e abaixa a pessoa para caber embaixo do teto (`teto()`).

## Motos
`motoT` e `motoR` em `VEI` têm `moto: 1`, com nomes e desenho do jogo. `gui`, `inc` e `gr` são o eixo do garfo, a inclinação dele e o ponto da mão no guidão. O modelo é em partes: `v_motoX` (corpo), `...G` (guidão, garfo e farol, que giram), `...R` (roda) e `...P` (descanso, só parada). Ela deita pouco na curva (`v.o`) e vira mais pelo guidão; as molas movem o corpo (`v.gy`) e as rodas ficam no chão. `sentaMoto()` usa a pose com juntas de `palco.js` (`posa3`) e põe o capacete.

## Vila 1° de Março
`vila.js`. Toda ilha tem a vila em `VILA` (`config.js`), ao sul da cidade. `fazVila()` roda uma vez, no aparelho que abriu o mundo, e grava peças comuns (`OBRAS`), moradores (`GENTE`, com `vi: 1`) e veículos. As ruas são os últimos trechos de `VIASM` (de `NVILA` em diante). `S.vila.t` é 1 quando o terreno estava livre e já nasce plano (`MALHA.vila`); em ilha antiga com obra no lugar é 0: cada construção que couber entra e o resto fica de fora. Não acrescente nada a `VIASM` depois dos trechos da vila sem rever isso.
- `vila.js` liga-se a `moradores.js` pelo objeto `EX` (aparência, o que fazer, o que vem antes, painel), porque `moradores.js` não pode importar `vila.js`. Em atividades, use `a.tp` para contar tempo: `a.t` é o nome da atividade.
- Trabalho: `A.em` (posto, padaria, oficina, roca, amb). Acidente: `machuca()` põe `fe: 1`; `VIT` é quem espera e `FAZ.socorro` é a ambulância, para morador ou jogador (`VIT.pid`). Bit 32 de `car.f` é a sirene. Criança nunca é atropelada.
- Família: `o.g` é 0 homem e 1 mulher. `oba(k)` são os dois botões de quem está deitado, a qualquer hora: `k` 0 "Oba-oba" (só corações, não gera filho) e 1 "Fazer filhos" (fica no botão de ataque). Só com um homem e uma mulher adultos (`o.b` 0) deitados lado a lado, e a outra pessoa precisa aceitar. Nada é mostrado: `cobre()` avisa `fx edre` e o edredom fechado (`edredomC`, `EDR[cama]` em `mundo.js`) cobre os dois por 9 segundos, com a câmera de cima. Os filhos pedidos ficam em `S.vila.ob` e `nasce()` põe o bebê no berço ao amanhecer. Idades em `DIAS` (1, 4 e 8 dias do jogo). Só adulto namora, casa ou tem filho, e nunca com parente. `S.fam[pessoa]` guarda o par do jogador, que pode ser um morador ou outro jogador (`namJ`, `namS`); `nm: 1` é namoro e sem ele é casamento. Com morador basta uma flor.
- `moveis.js` tem os móveis e utensílios; `guarda: 1` em `PECAS` faz o móvel funcionar como baú. `leito(cama, lado)` diz onde o corpo deita (a `camaC` tem dois lados).

## Carro dos outros
Entre uma mensagem `ca` e outra, `segue()` continua o movimento com a velocidade `v` e o giro `y`; `ex`, `ez` e `er` são a diferença para o lugar certo, que some aos poucos. `s` é a hora em que a mensagem saiu, para o atraso que varia na internet não virar tranco. Quem vai de carona usa o mesmo caminho dentro de `dirige()`.

## Acabamentos e casas novas
`acabamentos()` em `modcidade.js` faz paredes, janelas, portas (`fo` é a folha), arcos, piscina e flores. Peça com `passa` (o `arco`) fecha o cômodo para o telhado, mas dá para atravessar; `comVaranda()` em `cena.js` junta a varanda ao telhado da casa. Cômodo com laje ou telha por cima (nível 4 ou mais) não ganha telhado automático. `empena()` fecha a ponta dos telhados de telha. As casas prontas têm no máximo 12 de largura, para caber em lotes vizinhos, e a porta da frente fica no meio.

## Paredes finas
Os blocos de `FINO` (`mundo.js`) ocupam uma casa inteira no mapa, mas são desenhados e batem como parede de 30 cm no meio dela. `formaB(coluna, bloco)` devolve a forma (braços para os vizinhos e cantos cheios), `naForma` diz se um ponto está dentro, e `blocoFino` (`novos.js`) monta o modelo `tipo#forma` na hora. Nada disso é salvo.

## Bichos em casa, ninhos e tiros
`dono()` em `jogo.js`: `b.dn` 1 entrando, 2 dentro, 3 saindo; `vaga()` é o lugar de cada um. `M.S.nin[árvore]` é o ninho em obra (1 a 5, 5 com ovos; `ave()` em `fauna.js`). `acerta` limita o dano: 3 golpes, ou 2 a 3 tiros da `espingarda`. No criativo cada bicho é um item `bi_nome` e `eu.voa` é o voo.

## Pessoas
`gente.js`: cabeça esculpida (`rosto`, `casca`), tronco, roupas e calçados. `partes(o)` faz as partes de cima e de baixo de braços e pernas, usadas também por `membros` em `palco.js`. Em `userData.p`, `pE`, `pD`, `bE`, `bD` giram no quadril e no ombro, e `jpE`, `jpD`, `jbE`, `jbD` dobram o joelho (positivo) e o cotovelo (negativo). `o.u` roupa de cima, `o.v` de baixo, `o.s` calçado (`CIMA`, `BAIXO`, `PES`). Personagem antigo sem `v` usa bermuda ou, se mulher, saia. O passo está em `posa` (`cena.js`).

## Conversa
`fala()` aceita número (frase pronta) ou texto (até 160 letras); `UI.papo` mostra no canto. Não há mais microfone.

## Piscina e banheiro
Peça com `pisc` é um buraco com água: `naPisc(x, z)` dá 1 na borda e 2 dentro, `AGP` é o nível da água e `FUP` o fundo. Ao colocar, o terreno de dentro é cavado e os cantos ficam em `o.q`, para voltar quando tirar. `FAZ.banheiro` é o morador usando o vaso; `banheiroVila()` põe um banheiro também nas ilhas que já tinham a vila (`S.vila.b`).

## Testar no computador
`npm install`, depois `npm run dev`, e abra `http://localhost:8787/?pc=1` (WASD anda, espaço pula, F ataca, E usa, 1 a 9 escolhe o item, B constrói, I abre a mochila).

A versão antiga, inspirada em Marabá, está na branch `irmaos-antigo`.

## Comércio, energia, jogos e música
- `loja.js`: o comércio é uma construção (`PECAS.mercado`), uma por ilha. `M.S.loj[0] = [x, z, giro, 1]`; colocar de novo muda de lugar. `loc()` e `mun()` convertem entre o desenho de frente para o sul e o mundo. `tiraVelha()` remove o que aparecia sozinho na primeira versão. `SEC` e `TAPA` em `modloja.js` são as prateleiras e o que barra a passagem. `LOJ` em `mundo.js` liga isso à colisão. Os três atendentes são calculados em cada aparelho, não estão em `J.bichos` e por isso ninguém consegue feri-los.
- Troca: `VAL` é quanto vale o que se oferece e `PRE`, o preço. No criativo é só pegar.
- Todo móvel e veículo também é item `pc_nome` (`ITENS`, campo `casa`). Peça com custo `pc_...` só se consegue no comércio.
- `coisas.js`: `energia()` liga placas e postes (`AL` alcance entre postes, `SERVE` alcance até o aparelho) e desenha os fios. `botaoDe` é o botão de cada móvel e `acaoMao`, o do item na mão.
- `jogos.js`: dominó, cartas, sinuca, videogame, instrumentos e estúdio. Não há jogador da máquina: só quem está na ilha. O mestre (`e.ho`) guarda a partida e manda o estado (`jg`) para todos, também de 4 em 4 segundos; os outros pedem lugar (`jq`), mandam jogadas (`jp`) e a mira da sinuca (`jm`); `jc` avisa a ilha. Se o mestre cai, outro da mesa assume (`tique`). `e.as` são os lugares, `e.jo` quem está na partida, `e.on` se ela começou, `e.tr` treino sozinho na sinuca. A conta das bolas usa passo fixo para dar igual em todos os celulares. Nomes e desenhos próprios, sem marca.
- `palco.js`: tudo o que se vê nos jogos e na música. `MESAS[i]` guarda o estado de cada mesa (partida no chão usa número da casa + `NCHAO`), `eu.jg = [jogo, móvel, lugar]` vai na mensagem de posição e `posaJogo` põe a pessoa sentada, na sinuca ou tocando, com braços e pernas com juntas (`dobra`). `camPalco` são as câmeras. A tela usa o painel transparente `.palco` (`moldura` em `jogos.js`). Modelos com `L` no fim (`mesaJogoL`, `sinucaL`) são a mesa sem enfeite, usada durante a partida.

## Mundo aberto para quem tem o código
A ilha fica guardada no servidor e qualquer pessoa com o código entra quando quiser, com ou sem quem criou. Quem não criou é visita (`J.visita`): a ilha aparece em Minhas ilhas e em Continuar, mas a cópia fica só no servidor. Só quem tem a chave apaga. Quem comanda salva 4 segundos depois de assumir e a cada 40 segundos (`tSalva`, hora do relógio). Quando a ilha inteira chega de novo, `iguala()` aplica só a diferença, para não travar.

## Ilhas salvas
`sv_sala_<código>` é a cópia da ilha no aparelho e `sv_ilhas` a lista com nome, modo e dia (`minhasIlhas()` em `tela.js`). Quem cria a ilha guarda `sv_chave_<código>` e a manda como subprotocolo do WebSocket; o servidor só apaga (`DELETE /sala/<código>`) com essa chave e sem ninguém dentro. Ilhas antigas não têm chave e saem só do aparelho.

## Colocar direto da mão
Toda peça de `PECAS` é também um item `pc_<nome>`, igual aos bichos (`bi_`), pássaros (`av_`), moradores, veículos e blocos. Com um deles na mão, `miraMao()` em `tela.js` mostra o fantasma (`mO`), o botão de ataque vira Colocar (`poeDaMao()` em `jogo.js`) e `#bR` é o Girar (setas ←→ no controle). O modo construção (martelo) continua existindo. Na sobrevivência, `soMat` e `temB` conferem material. `GRUPOS` em `tela.js` são as divisões do inventário; não há quadrados vazios. No criativo, dois toques na seta de pular ligam o voo (`toqueDuplo`).

## Enfeites pequenos
`enfeites.js`: `MO[k]` são os objetos pequenos (louça, higiene, enfeites, eletrônicos) e `grandes()` os móveis novos. Peça com `t: 'enf'` em `PECAS`; `par: 1` vai na parede. Ficam em `M.S.enf[id] = [k, x, y, z, giro]`, em qualquer ponto em cima de móvel ou chão; `caiEnf` cuida deles quando o móvel sai. Sem marcas reais nos rótulos.

## Avisos
No topo só aparece quem entrou e quem saiu (`J.ui.avisa`). Nascimentos e o resto não avisam: `todos` joga fora os textos e deixa só o som. A linha pequena em cima da barra (`toast`) é só para explicar por que algo não deu certo. Não acrescente avisos novos.

## Energia
Tudo que é elétrico funciona sempre. Placa solar, poste e fios são só enfeite.

## Pesca, arapuca, estilingue e pião
- Pesca em `jogo.js` (`lanca`, `puxa`, `pescando`): `pesca.s` é 0 chegando e beliscando, 1 boia afundou, 2 briga (`te` força da linha, `ru` corrida, `d` distância), 3 saindo da água. Segurar puxa, soltar quando ele corre. Na briga a vista acompanha o peixe e depois volta (`olhar`). `boia()` vai na posição, para os outros verem.
- Arapuca em `fauna.js` (`chamaAve`, `naArapuca`): com isca, um pássaro vem voando, pousa a uns 2,5 m, vai comendo e é preso. Gente a menos de 3 m espanta.
- O estilingue usa `arco()` com pedra; o pião fica em `pioes` (mensagem `pi`), não é salvo.

## Mapinha e lugares marcados
`mapinha.js`: `#mini` no canto (norte sempre para cima), `#coord` com X, Z e o rumo, e `mapaGrande()`. A terra é desenhada uma vez em `base` (4 pontos por bloco, 2 no gráfico leve), em ladrilhos de 32 blocos, do mais perto para o mais longe; depois os ladrilhos em volta da pessoa são refeitos sempre, para mostrar obras novas. `marcas` é de cada pessoa e fica só no aparelho (`sv_marcas_<sala>`); a que tem `g: 1` está guiando: `C.feixe` é o facho de luz e `guia()` em `tela.js` o nome com a distância ou a seta na beirada. Ela para de guiar a 3 metros. No controle, Share abre o mapa e o analógico direito move a mira (`cursorMapa`).

## Inventário, construção e câmera de cima
- Abas em cima (`GRUPOS`). `FORA` esconde peças repetidas; `oculto(k)` esconde o que só existe na construção. O X deixa `eu.sel = -1`: a mão fica livre e o item continua na barra.
- O martelo só tem casas e prédios, veículos, ruas e pontes, sempre visto de cima e sem prender em lote. Não há mais marcas de terreno.
- `vista.cy` é o giro da câmera de cima. `cobertura()` esconde telhado, laje e andar de cima (`cob`) e abaixa a parede do lado da câmera.
- `centroPecas()` monta só as peças perto de quem olha (`PC`): não tire, é o que segura o peso das vilas.

## Gestos
`GS` lista os gestos; `mostraGs(k, pid, alvo)` avisa todos e `poseGs` faz a pose. Beijo só entre o par, adultos. Nada de cena de sexo: o oba-oba é só edredom fechado e corações.

## Bichos
`NADA` diz quem nada (`bate` com quem = 5) e `BOIA` (`cena.js`) quanto do corpo afunda. Comem milho jogado (`S.cai`), cocho (`o.q`) e bebem no `bebedouroA` (`o.ag` água, `o.su` sujeira).

## Sobrados
`sobrado()` em `prontas.js`. Móvel comum só fica no chão, então no andar de cima os móveis são enfeites (`aSofa`, `aTapete`...), postos por `b.e()` e `poeEnf()`.

## Outras vilas e ônibus
`VILAS` em `onibus.js`; `fazVilas()` roda uma vez por ilha (`S.vila.ob2`) e só constrói onde está livre. `S.vila.pt` são as paradas, na ordem. `FAZ.onibus` é o motorista e `FAZ.viaja` o passageiro. Os bancos ficam em `car.lo[pessoa]`; `banco()`, `sobe()` e `desceDo()` em `carros.js`. Jogador pede para descer com `desce` e o ônibus para.

## Virar o celular
`GIRO` em `carros.js` lê o sensor de movimento e vale como volante; a alavanca tem preferência. O iPhone pede permissão a cada abertura.

## Relógio
Um dia tem `DIA` = 960 segundos: `CLARO` = 680 de sol e 280 de noite. Use sempre `horaDe(S)` e `diaDe(S)` (`mundo.js`), nunca contas com `S.t`. `S.t0` é o acerto das ilhas feitas quando o dia tinha 600 segundos.

## Móveis em qualquer ângulo
`o.r` de um móvel pode ter fração (0,5 é 45 graus) e `o.d = [dx, dz]` é o desvio do meio da casa. Use `lado(o)` para saber o lado (0 a 3) e `meioO(i, o)` para o meio. O botão `#bS` alterna Solto e Encaixado (`sv_solto`); segurar Girar gira direto.

## Fazenda
- Laço: `S.bic[id].lc` é quem leva e `S.bic[id].am = [x, z, estaca]` é onde está amarrado; `preso()` move o bicho. Bicho solto laçado vira da ilha.
- `tratorito` (`pe: 1`, a pessoa vai andando atrás) e `trator`: `ara` é o raio e `araz` o lugar da grade. `araTerra()` em `estrada.js` alisa e `S.sol` vira 2.
- Irrigação: `rede()` liga bomba (perto de água doce ou poço), caixas e aspersores a até 26 m; os canos são só desenho. `regaTudo()` roda no dono da sala. `peCaixa` com `cx: 1` tem a caixa em cima.
- Raças: `GAL` em `config.js` tem todas as galinhas e galos (teste com `GAL.has(k)`). Nome de bicho não pode terminar em `P` nem `L`: são os sufixos do pelo e do modelo distante.
- `lagartixa`: `cacaLag()` faz o cachorro correr atrás.
- Material `ram` balança com o vento: não use em móveis.
