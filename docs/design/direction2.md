# Direção visual 2: de documento para app com identidade
Complementa direction.md e DESIGN.md; onde divergir, vale este. Telas, textos e regras de flow2.md não mudam.
Selos: **[I]** inegociável · **[P]** preferência · **[R]** risco. **[visto]** = olhei num esboço descartado a 360×640 e 390×844, nos dois temas (o de 360, só no claro). Tablet e computador são especificação, ainda não vista.
## 0. Ideia: a cor conta a compra
O risco nasce na Lista, enche o carrinho e chega a Compras: **compra fechada é o carrinho que já foi para casa**. Cada aba tem um clima próprio, tirado do significado, não de enfeite.

| Aba | Clima | Cor forte |
|---|---|---|
| Lista | branca, ganha beterraba ao marcar (igual à v1) | beterraba, só no que já foi pego |
| Compras | painel beterraba com gasto e colunas por mês | beterraba, porque tudo ali já foi pego |
| Preços | cinza frio e branco, traço na cor do texto | âmbar subiu, petróleo caiu; **beterraba nunca** |
| Ajustes | cinza frio e branco | nenhuma |

**[I]** Beterraba = "já peguei". Não aparece em aba ativa, link, foco, botão comum, filtro nem alta de preço. Única exceção: a marca fora do uso (tela inicial do aparelho, F7, "Sobre").

### Tokens novos (os da v1 continuam)
| Papel | Claro | Escuro |
|---|---|---|
| Fundo de Compras, Preços e Ajustes (já existe) | `#EDF0F2` | `#141113` |
| Grupo (superfície, já existe) | `#FFFFFF` | `#201B1E` |
| Linha dentro do grupo | `#E1E6E9` | `#352D32` |
| Aba, opção e linha selecionadas | `#DCE2E6` | `#3B3338` |
| Coluna de mês comum / destacada | `#B84E7D` / `#A3145B` | `#C46A93` / `#FF8FBC` |
| Véu das folhas | `#21171D` a 45% | `#000000` a 60% |

Medido: colunas passam de 3,6:1 sobre a faixa; texto secundário, de 5,3:1 no fundo, na faixa e na seleção.
## 1. Marca "Risca" (provisória) [visto a 24, 64 e 192 px]
- **Ícone** (`marca/icone.svg`): um **r** cujo braço é o risco e sai pela borda direita. Letra e gesto são a mesma forma. Branco chapado em `#A3145B`, canto 116/512. Sem segunda cor, ✓ ou brilho.
- **Nome** (`marca/logo.svg`, em curvas): "Risca", Instrument Sans 700, só a inicial maiúscula. Usa `currentColor`; no escuro, `#F5EFF2`. Área livre em volta: 1/4 da altura do ícone.
- **[I] O nome nunca aparece riscado.** Riscado, no app, quer dizer "peguei"; na marca pareceria cancelado.
- **Dentro do app, a marca tem a cor do texto:** quadrado `#21171D` com r branco; no escuro, `#F5EFF2` com r `#201B1E`. Assim a Lista ainda começa sem beterraba. Mesmo desenho, trocando os dois `fill`.
- Ícone de instalação: mesma arte sem o canto (`rx=0`), 192 e 512; o r cabe na área segura e só o risco é cortado. Favicon: icone.svg.
- **[R]** Pode lembrar outra marca com "r"; pesquisar antes de publicar, junto com o nome.
## 2. F7 Boas-vindas: o slogan É a demonstração [visto]
Não há ilustração nem carrossel: as três palavras são três itens da lista, cada um num momento do gesto.

| Marcador (34) | Palavra | Texto (16, secundário) |
|---|---|---|
| círculo vazio | **Anotou,** | Escreva o que falta em casa. |
| cheio com ✓ | **pegou,** | No mercado, toque no item. |
| cheio com ✓ | **riscou.** com o risco | Feche a compra e veja quanto gastou e o que subiu de preço. |

- **O risco de "riscou." passa da palavra e sai pela borda direita da tela**, como no ícone. Espessura 7 px, por trás das letras, a 58% da altura.
- Celular: fundo na superfície; logo no topo (ícone 28, nome 22/700) e X à direita; palavras com `clamp(44px, min(8.4svh, 18vw), 72px)`, peso 700, distribuídas na altura livre; margem lateral 24. Embaixo, área beterraba cheia (`#A3145B` / `#8F1550`) até a base: "Sem cadastro. Tudo fica só neste aparelho." (15, branco), **Começar minha lista** (52, branco com letra `#A3145B`), "Ver com dados de exemplo" (48, texto branco sublinhado). Tudo cabe em 360×640 sem rolar.
- Movimento, uma vez: 0 ms tudo escrito e botões já ativos; 300 ms enche o círculo de "pegou"; 700 ms o de "riscou"; 850 ms o risco corre em 420 ms até a borda. **[I]** Nada espera a animação. Movimento reduzido: quadro final direto.
- Tablet: mesma composição, palavras 88, conteúdo com até 560 de largura; o risco vai até a borda da tela.
- Computador: duas partes, 62% (palavras a 104, margem 72) e 38% beterraba com privacidade e botões na base; o risco termina no encontro das duas.
- Reaberta por Ajustes: igual, com um só botão **Entendi**.
## 3. Cabeçalho e navegação
**[I] Aba ativa = cápsula cinza atrás do ícone + ícone e rótulo na cor do texto + rótulo 700.** Inativa: secundário, 400. São forma e peso, nunca beterraba. Com `aria-current="page"`.
Ícones de traço 2, 24×24, próprios: Lista (três linhas com pontos), Compras (três colunas), Preços (linha que sobe com ponta), Ajustes (dois controles deslizantes).

| | Celular < 720 [visto] | Tablet 720 a 1199 | Computador ≥ 1200 |
|---|---|---|---|
| Lugar | embaixo, 60 + área segura | barra no topo, 64, superfície, linha embaixo | lateral de 224, fundo cinza |
| Aba | ícone 22 em cápsula 56×28, rótulo 13 embaixo | ícone 22 + rótulo 16 lado a lado; cápsula envolve os dois, 44 de altura; toque 48 | linha de 48, ícone + rótulo 16, cápsula na largura toda |
| Marca | ícone 28 à esquerda do título | ícone 32; o nome aparece a partir de 900 | ícone 32 + "Risca" 22/700, topo de 72 |

- Cabeçalho do celular: 56. Ícone 28, título 24/700 (na Lista, o nome da lista 22 com a seta), uma ação à direita. T3 e T4 trocam o ícone pela seta de voltar. Nas outras telas o título rola com o conteúdo; na Lista fica fixo.
- Lateral, de cima para baixo: marca, 4 abas, "Suas listas" + Nova lista; na base, botão de tema (48). A lista aberta usa a cápsula só na aba Lista; nas demais, peso 600 sem fundo, para não haver dois "aqui".
- Lista no celular: faixa do total e abas somam 124. Abaixo de 640 de altura, as abas somem ao rolar para baixo (regra da v1).
- **[R]** Texto do sistema ampliado: o rótulo pode crescer até 16 e a barra acompanha; não cortar com reticências.
## 4. Compras: um painel e depois o extrato [visto no celular]
1. **Filtros:** dois seletores de 44 (toque 48), raio 12, na proporção 2:3, seta à direita. "Todos os mercados" não pode quebrar linha: a 360, 15 px.
2. **Painel do gasto:** faixa beterraba clara (`#F4DCE6` / `#3A1428`), de borda a borda no celular, sem cantos. "Você gastou" 15, total 40/700, "4 compras. 1 preço estimado incluído." 15.
3. **Colunas por mês, dentro do painel:** 132 de altura total, base em zero, sem eixo, grade ou legenda. Uma coluna por mês, topo arredondado 4, vão 12 (6 com mais de 6 meses), largura máxima 96. Mês embaixo (14), valor inteiro em cima ("R$ 111", 15/600).
   - Destaque no mês mais recente: coluna mais forte e mês em 700. O preço exato está no subtotal da lista.
   - Até 4 meses, todos têm valor. De 5 a 12, só o maior e o mais recente. Mais de 12: os 12 últimos e "Mostrando os últimos 12 meses".
   - Mês sem compra: base de 2 px e nenhum valor. Mês cortado pelo período: "desde 21/9" sob o mês. Só um mês no período: sem gráfico; o total basta.
   - **[I]** A soma das colunas é o total da tela, salvo no caso dos 12 meses. Tabela equivalente para leitor de tela. **[P]** Tocar numa coluna rola até o mês; nada se filtra.
4. **Extrato:** "Dezembro" e "R$ 111,20" (15/600) fora do grupo; as compras do mês num só grupo branco. Linha de 64: mercado 17/600, "9 de dez. · Compra do mês · 8 itens" 14; total 17/600 à direita.
- **Tablet:** painel com raio 16 e margem 24; texto do total à esquerda (40%) e colunas à direita. A partir de 960, índice à esquerda e compra (T3) à direita, em 400.
- **Computador:** menu 224 | índice flexível | T3 em 400, na faixa beterraba clara até a base, igual a "No carrinho": é o mesmo carrinho, agora fechado. A linha aberta ganha fundo de seleção. **[P]**
## 5. Preços: ler descendo o olho pela direita [visto no celular]
Um só grupo branco com todos os itens; ordem ("Mais subiu") à direita do título "7 itens". Busca em linha própria, 44.

| Largura | Colunas da linha |
|---|---|
| Celular, 64 | nome 17/600 (até 2 linhas) e "17 kg em 3 compras" 14 · minigráfico 56×28 · preço 17/600 e variação 14/600, coluna de 104 à direita |
| Tablet, 64 | iguais, com minigráfico 120×32 e, abaixo de 960, quantidade em coluna própria (140) |
| Computador, 56 | Item · Você comprou (120) · Preço no tempo (120×32) · Último preço (112) · Variação (136: "Subiu 10%" e "R$ 0,50/kg"). Cabeçalho 14, secundário. Com índice menor que 700, volta à linha do tablet |

- Variação sempre com palavra: **Subiu 10%** (`#874600`/`#F3B562`), **Caiu 9,2%** (`#005F6B`/`#72CCD5`), **Preço igual** e **1ª compra** (secundário). "R$ a mais" fica em T4 e no computador.
- **Minigráfico:** linha de 2 px na cor do texto; só o último ponto (raio 4) tem a cor da variação. Sem área, eixo ou número. A partir de 3 preços confirmados e comparáveis, do mesmo mercado do último preço; com menos, o espaço fica vazio, sem traço.
- **[I] Escala honesta:** a altura representa pelo menos 20% do preço médio, para 1% não parecer disparada. É enfeite para leitor de tela (`aria-hidden`): palavra e valor já dizem tudo.
- T4 (painel de 400): o gráfico grande segue a regra da v1; mesma linha, mesmos pontos. Item aberto: fundo de seleção na linha.
## 6. Ajustes, folhas, faixas e vazios
- **Ajustes:** um grupo por assunto, título 15/600 fora. Linha de 56: rótulo 17, estado 14 embaixo, seta só se abrir outra coisa. Ícone apenas na navegação. Tema é seletor de três partes (44, escolha com fundo de seleção e 600). "Sobre" vem sem grupo: logo 40, slogan, versão e privacidade. **Apagar tudo** fica 32 abaixo, sozinho, letra `#B3200E` / `#FFA08F`, sem fundo cheio. Tablet e computador: coluna de 640; não abrir em duas.
- **F5 e F6:** folha da v1 com alça 36×4, título 22, blocos no fundo cinza e raio 12. F5: "3 meses · todos os mercados · 4 compras", depois os dois formatos em linhas de 64. F6: "No backup" e "Neste aparelho" lado a lado, com listas e compras em 24/700; Substituir usa a cor de erro; Baixar backup do atual vem antes. Só um botão cheio por folha.
- **Faixa de exemplo:** 40 no alto de todas as telas, fundo `#21171D`, letra branca 14 (no escuro, `#F5EFF2` com `#201B1E`): "Dados de exemplo" e "Sair do exemplo" sublinhado, com toque de 48. Avisa sem parecer erro.
- **Faixa Instalar:** só em Compras, como linha de grupo branco (64) entre o título e os filtros: ícone beterraba 36, "Leve o Risca na tela inicial", **Instalar** e X de 48.
- **Vazios:** o próprio desenho da tela à espera, nunca ilustração. Texto 24/700 e apoio 16, alinhados à esquerda, no alto da área útil; botões abaixo.

| Tela | Desenho | Texto |
|---|---|---|
| Lista | um círculo vazio de 34, como em F7 | **Sua lista está pronta.** Anote o que falta em casa. |
| Compras | três bases de coluna, 2 px | **Sua primeira compra vai aparecer aqui.** Feche uma compra para ver quanto gastou, mês a mês. |
| Preços | um ponto vazado na altura do meio | **Aqui você vê o que subiu.** A comparação começa na segunda compra do mesmo item. |
## 7. Superfícies, cantos e densidade
- **Três níveis, por tom:** fundo cinza, grupo branco, folha. Sombra só na folha e na mensagem de Desfazer: `0 8px 32px rgb(33 23 29 / .18)`; no escuro, contorno `#352D32`.
- **Cantos:** grupo e folha 16; campo, botão e bloco interno 12; coluna 4; cápsula metade da altura. Faixas de borda a borda, sem canto.
- **[I] Um grupo reúne linhas; um item nunca é um cartão.** Sem grupo dentro de grupo, sem painéis iguais lado a lado, sem moldura e sombra juntas. A Lista segue lisa, sem grupos nem linhas divisórias.
- Grupo a 8 da borda no celular, 24 nas demais; recuo interno 12 (celular) ou 16. Entre grupos 20; título a 8 do grupo. Linha fina só entre linhas do mesmo grupo.
- No computador, T2, T5 e T6 não passam de 1440 no conjunto; acima disso, centraliza.
## 8. Riscos e o que confirmar
- **Beterraba em Compras** estende o sentido de "já peguei". Se o dono estranhar: painel branco e colunas na cor do texto; nada mais muda.
- F7 depende de o risco ser visto: conferir a 360×640 com barra do navegador e com texto a 200%; ali a tela rola e os botões continuam alcançáveis.
- Item de 2 linhas com preço de 9 caracteres a 360 coube; "R$ 1.234,56/kg" precisa de teste (reduzir a 15, não quebrar).
- Preferência livre: tom da cápsula, 104 px das palavras no computador, T3 na faixa colorida, tempos de F7.
