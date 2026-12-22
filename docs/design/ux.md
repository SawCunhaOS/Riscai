# UX: lista de compras de mercado
Origem: **[S]** = skill ui-ux-pro-max (busca ou guia de referência). **[O]** = opinião minha. **[F]** = já está no flow.md. Medidas marcadas [O] são ponto de partida, sem teste com pessoas.

## 0. O que a busca trouxe
- **Aproveitado [S]:** o produto "Grocery & Shopping List" existe na base: visual plano, cor em blocos, microinterações, foco em lista.
- **Descartado:** `--design-system` sugeriu landing page (Hero > vídeo > recursos > CTA). Isto é um app: abre direto na lista [F]. Também saem "cores por categoria de comida" (não há categorias) e o candlestick no gráfico (a própria base o limita a investimento).
- **Só referência:** verde #059669, âmbar #D97706, Rubik/Nunito Sans. É o caminho óbvio de mercado; o briefing pede visual próprio, então a direção visual decide.
- **Sem resultado útil:** "nested interactive controls" (linha com dois alvos) e "offline status". O que digo sobre os dois é [O], apoiado em regras gerais de toque e feedback.

## 1. Recomendações, em ordem de impacto
### R1. Linha com dois alvos separados de verdade (T1)
- Dois botões irmãos, nunca um dentro do outro: **marcar** (marcador + nome + quantidade, toda a sobra da largura) e **preço** (à direita). Botão aninhado quebra teclado e leitor de tela. [O]
- Alvos com no mínimo 48 px de altura e 8 px entre eles [S]. Linha com 64 px ou mais; preço com 88 px ou mais de largura [O].
- O vão de 8 px não faz nada. Na dúvida, nada acontece: melhor que abrir folha ou marcar errado. [O]
- O preço precisa parecer botão (fundo ou contorno e sinal de edição). Sem preço: "+ preço", nunca "R$ 0,00". [O]
- Ação só ao soltar o dedo; rolar cancela. Sem deslizar nem segurar como único caminho [S: gesture-alternative].
- Marcar: `role="checkbox"` com `aria-checked`, rótulo "Arroz, 2 un". Preço: "Editar Arroz, estimado R$ 5,90".
- Motivo: é a ação principal, repetida em toda a compra, com uma mão.
### R2. A lista não pode andar sob o dedo
- Resposta visual imediata ao toque: marcador preenchido, ícone e nome riscado [F].
- A linha desce cerca de 1 s depois [F]. **Contar esse tempo a partir do último toque na lista**, movendo todas as marcadas juntas, e nunca durante toque ou rolagem. Senão, ao marcar três itens seguidos, o primeiro desce e o terceiro muda de lugar na hora do toque. [O]
- Movimento de 150 a 300 ms, que um novo toque interrompe [S]. Com movimento reduzido, troca sem animar [S].
- Ao mover, manter a rolagem ancorada e o foco no próximo item pendente, só se o foco estava na linha movida. [O]
- Um único aviso `role="status"`: "Arroz no carrinho. Total R$ 84,30". Não anunciar número solto [S].
### R3. Polegar primeiro: ações frequentes embaixo (T1)
- De baixo para cima: menu (Lista, Relatório) > total e "Fechar compra" > campo de adicionar > lista. Topo só para nome da lista e Compartilhar, usados menos. [O]
- O conjunto fixo ocupa no máximo cerca de 1/3 da altura. Com teclado aberto, ficam só o campo e o botão Adicionar. Em tela baixa ou zoom de 200%, o campo deixa de ser fixo. [O]
- Reservar o espaço do conjunto fixo e a área segura do aparelho, para não cobrir a última linha nem o foco [S: focus-not-obscured].
- "Fechar compra" longe do menu, com pelo menos 8 px, e nunca desativado sem explicação: sem itens, o toque diz "Marque ao menos um item para fechar" (critério 14).
- Adicionar: Enter ou botão; o campo limpa e mantém o foco. Rótulo visível ou nome acessível, não só texto de exemplo [S].
### R4. Leitura em pé, a um braço de distância
- Nome do item 18 px ou mais, peso médio; preço 17 a 18 px; total 22 px ou mais; apoio nunca abaixo de 14 px. [O]
- Contraste 4,5:1 é o mínimo [S]. Para nome, preço e total, mirar em 7:1, por causa de brilho e reflexo. [O]
- Item marcado continua legível: riscar e trocar o ícone, sem baixar opacidade a ponto de perder 4,5:1. [O]
- Números tabulares em preços e total [S: number-tabular]. Tema claro como padrão; o escuro, se houver, com contraste conferido à parte.
- Ordem visual da linha: nome > quantidade > preço. Na tela: itens a comprar > total > campo. "No carrinho" mais quieto. Sem cartões, fotos ou selos por linha. [O]
- Nome em até duas linhas [F]; preço e área de marcar não encolhem.
### R5. Situação do preço em texto, não só em cor
- Confirmado "R$ 5,90"; estimado "~ R$ 5,90" com "estimado" no nome acessível; sem preço "+ preço". No rodapé: "2 estimados · 1 sem preço" [F].
- Variação sempre com palavra, valor, % e referência: "Subiu R$ 0,50 (10%) no mesmo mercado". Vermelho/verde só como reforço [S: color-only].
- Outro mercado: tom neutro, sem seta nem cor de alta: "R$ 1,20 a mais que no Mercado X".
### R6. F1 a F4: folha no celular, painel no computador
| | Celular | Computador (>= 1024 px) |
|---|---|---|
| Forma | Folha de baixo, título e Fechar visíveis, ação principal fixa no pé | Coluna à direita; lista ativa e visível |
| Modal? | Sim: foco entra, Tab preso, Esc fecha, foco volta à origem [S] | Não: sem véu nem Tab preso; Esc fecha e o foco volta [O] |
| Navegação | Menu inferior | Lateral com listas + Lista/Relatório [F; S: adaptive-navigation] |

- Foco inicial no **título**, não no campo: assim F1 abre sem teclado [F]. O botão Voltar do aparelho fecha a folha. [O]
- Altura da folha pelo conteúdo, até cerca de 90%; rolagem interna; o pé sobe com o teclado. Arrastar para fechar só como extra. [O]
- **Uma folha por vez.** F2 > "Preencher um item" troca o conteúdo por F1 com "Voltar ao fechamento", sem empilhar. [O]
- No computador, trocar de item com valor não salvo faz a mesma pergunta do fechar [F; S: sheet-dismiss-confirm].
- Entre 768 e 1023 px: painel sobre a tela, modal, à direita. Listas fixas só a partir de 1024 px. [O]
- F3 no computador é a lateral; criar e renomear acontecem nela, sem painel extra. F4 usa o painel da direita.

Conteúdo por folha:
- **F1:** preço primeiro, com foco visual; depois quantidade com − e + de 48 px; un/kg; embalagem recolhida em "Tamanho da embalagem (opcional)". Total ao vivo. "Não encontrei" e "Tirar da lista" separados do Salvar. [O]
- **F2:** total > mercado e data já preenchidos > preços duvidosos > o que sobrou. "Fechar compra" sempre visível, mesmo com avisos. Mercado mostra o escolhido e abre as opções só ao tocar. [O]
- **F3:** a lista atual tem marca e texto "atual". Tocar no nome troca; renomear e excluir ficam num botão de opções por linha. "Nova lista" embaixo. [O]
- **F4:** texto exato, depois "Enviar" como ação principal, "Copiar texto", "Copiar link". Frase "É uma cópia: marcações não sincronizam". "Copiado" no próprio botão e por `role="status"`. [O]
### R7. Gráfico de preço por item (T4)
- Ordem: conclusão em texto > último preço em cada mercado > gráfico > registros. O gráfico confirma, não é a única fonte [S: screen-reader-summary].
- **Até 3 pontos confirmados: sem gráfico**, só cartão e registros [S: a base indica linha a partir de 4].
- 4 ou mais: linha com eixo do tempo real, preço por medida (R$/kg, R$/L, R$/un) no título. Mercado diferencia por traço **e** forma do ponto, com nome ao lado [S]. Não ligar pontos de mercados diferentes: sugeriria aumento que o fluxo proíbe. [O]
- Estimados e medidas incompatíveis ficam fora da linha e aparecem nos registros com o motivo. [F/O]
- Registros sempre visíveis em tabela ou lista (data, mercado, embalagem, preço) [S]. Tocar no registro abre T3; ponto do gráfico nunca é o único caminho.
- Pontos com alvo de 44 px, foco por teclado e valor sem depender de hover [S]. Linha >= 3:1; textos >= 4,5:1 [S]. Escala que não começa em zero deve dizer isso. [O]
- Muitos mercados: destacar o mais usado e deixar os outros só na tabela, com aviso. [O]
### R8. Relatório responde a três perguntas, nesta ordem (T2)
- Quanto gastei > o que mudou de preço (subiu, caiu, igual) > quanto compro; depois as compras, com mercado e lista. Comparação entre itens em barras com valor escrito, até 15; acima disso, lista [S]. Sem pizza. [O]
- Celular: uma coluna, sem tabela com rolagem lateral. Computador: relatório à esquerda, T3/T4 ao lado [F].
- T3: cabeçalho com mercado, data, lista e total; itens com o preço tocável, como em T1. Excluir fica no fim, com confirmação.
### R9. Estados
| Estado | Como mostrar |
|---|---|
| Vazio | Frase + uma ação [S]. T1: campo em destaque, sem ilustração que empurre o campo. T2: "Feche a primeira compra para ver gastos aqui" e botão para a Lista |
| Carregando | Só após cerca de 300 ms [F]: estrutura parada no tamanho final, `aria-busy`, sem falso vazio nem salto [S] |
| Erro de campo | Junto ao campo, ligado por `aria-describedby`; conferir ao sair do campo e ao salvar; some quando corrigido [S]. Foco vai ao primeiro erro |
| Erro de gravação | Aviso fixo com "Tentar de novo"; não some sozinho [S]. A linha volta ao estado anterior |
| Sem internet | Uma linha discreta abaixo do topo, sem bloquear nem cobrir a lista |
| Sucesso | Marcar: só a linha muda. Fechar: T3 com "Compra fechada". Copiar: retorno no botão |
| Desfazer | Aviso acima do conjunto fixo, sem roubar foco, pausa com foco ou toque [S/O] |
| Compra de outro dia | Faixa em T1 com as três opções; não é modal, para não travar a lista [O] |

## 2. Inegociável e preferência
### Inegociável
1. Marcar é um toque, sem teclado, folha ou pergunta.
2. Dois alvos independentes, >= 48 px de altura, com 8 px entre eles.
3. Nenhuma linha muda de lugar durante uma sequência de toques.
4. Contraste >= 4,5:1 em texto (inclusive riscado) e >= 3:1 em ícones, contornos de controle e gráfico.
5. Nada só por cor, gesto ou hover. Foco visível, tudo por teclado, foco não coberto por barra fixa.
6. Foco correto nas folhas: entra, fica, sai com Esc e volta. No painel não modal, só entra, Esc e volta.
7. Gráfico sempre com resumo e registros em texto. Outro mercado nunca é "aumento".
8. Rótulo visível em cada campo; erro ao lado, com o digitado preservado. Zoom liberado e campos com 16 px ou mais.
9. Movimento reduzido respeitado. Dados de exemplo identificados em T1 e T2.
### Preferência
- Paleta, fontes, cantos e estilo do marcador; ícones em SVG, uma só família.
- Campo de adicionar embaixo (R3), desde que continue ao alcance durante a rolagem.
- Marcador à esquerda ou à direita; medidas acima do mínimo; vibração curta ao marcar, sem depender dela.
- "No carrinho" recolhível, aberto por padrão. Tema escuro. Barras ou só lista em T2.

## 3. Riscos e decisões pendentes
### Riscos no fluxo aprovado (nada foi alterado)
- **Descida em 1 s por linha** gera toque errado em sequência. R2 mantém a ideia e muda só o início da contagem.
- **Um toque desmarca**: encostar num item do carrinho o devolve sem aviso. O retorno visual e o total ajudam; observar em teste.
- **Preço entre mercados**: o T4 "desde o primeiro registro" precisa seguir a regra do mesmo mercado, ou contradiz a seção 0.A.
- **Desfazer de compra fechada**: 5 s é pouco para quem está no caixa. Em T3, manter visível até sair da tela.
- **Barra inferior cheia**: menu, total e campo disputam altura em celular pequeno. Conferir em 360 x 640 com teclado aberto.
- **Preço por centavos** (590 → R$ 5,90): apagar e colar precisam funcionar; mostrar o valor já formatado.
- **"Muito diferente"** compara preço por medida: esquecer de trocar a embalagem dispara o aviso à toa. A pergunta deve citar a embalagem.
### Decisões pendentes (segui com a opção mais segura)
| # | Decisão | Opção adotada |
|---|---|---|
| U1 | Contar a descida desde o último toque? | Sim, movendo as marcadas juntas |
| U2 | Campo de adicionar em cima ou embaixo? | Embaixo; validar em tela pequena |
| U3 | Gráfico com quantos pontos? | 4 ou mais confirmados; menos que isso, texto e registros |
| U4 | "Desde o primeiro registro" de qual mercado? | Do mesmo mercado da última compra confirmada |
| U5 | Tema escuro no protótipo? | Não obrigatório; claro primeiro |

**Como conferir:** 360 x 640, 390 x 844, 768, 1024 e 1440 px; zoom de 200%; só teclado; movimento reduzido; marcar cinco itens seguidos com o polegar, sem erro.
