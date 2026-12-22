# Direção visual: lista de compras

Origem: **[skill]** = design-taste-frontend. **[opinião]** = minha. **[teste]** = medido por mim. Fluxo mantido sem mudar telas.
Sorteio da skill (tipo `dashboard`): `proof` (edição ao lado do efeito), depois `inline`, `directory` e `worktop`. Uso `inline` nas linhas, `proof` no painel do item e `directory` no Relatório. As fontes vêm dos mesmos sorteios.

**Ideia dominante: "O risco" [opinião].** A lista começa sem cor. Cada item pego é riscado, e o risco traz a cor: beterraba quer dizer "já peguei" e nada mais. Quanto mais a compra avança, mais a tela se colore de baixo para cima. O progresso aparece sem barra nem gráfico.
## 1. Recomendações em ordem de impacto
### 1.1 O risco é a assinatura e a cor é o estado
Motivo: um só gesto, lido de relance e com o braço esticado, vale mais que qualquer enfeite.
- Risco de **3 px, reto, por trás das letras**, a 58% da altura da linha. Em nome de duas linhas, risca a primeira e segue na segunda. O nome continua legível nos dois temas [teste].
- Risca **só o nome**. Nunca preço ou quantidade: preço riscado parece promoção.
- Junto do risco, o círculo da esquerda fica cheio e ganha um ✓. São três sinais; a cor nunca vai sozinha.
- Movimento: o risco corre da esquerda para a direita em 180 ms, começando no toque. Após cerca de 1 s sem novas marcações, a linha desce para "No carrinho" em 240 ms. Desmarcar recolhe o risco. Com movimento reduzido, tudo é imediato [skill].
- **Cada nova marcação reinicia essa espera e as linhas descem juntas.** Se a primeira descesse enquanto a pessoa toca na terceira, a lista andaria sob o dedo.
- Sem confete, brilho, som ou traço "à mão".
### 1.2 Celular: a lista ocupa a tela e as ações ficam no polegar
Motivo: anotar e marcar são o uso diário; o resto recua. Medidas para 360 a 430 px de largura:

| Faixa | Altura | Conteúdo |
|---|---|---|
| Topo | 52 px | Nome da lista (22 px, abre Suas listas) e Compartilhar |
| Lista | o que sobrar | "A comprar", "Não encontrados", "No carrinho" |
| Campo fixo | 52 px | "Anotar item" e botão Adicionar |
| Total | 64 px | R$, avisos e "Fechar compra" |
| Menu | 52 px + área segura | Lista e Relatório |

- Linha de no mínimo 64 px: círculo (26), nome (20/24, até duas linhas) com quantidade abaixo (15), preço à direita (17, alvo mínimo 88 × 48 px). A linha inteira marca, menos o preço.
- O campo fica embaixo porque o item novo entra no fim de "A comprar": ao adicionar, a rolagem leva esse item para logo acima do campo. Com o teclado aberto, Total e Menu somem.
- **Sem cartões e sem linhas divisórias.** "A comprar" é fundo liso; "No carrinho" é uma faixa contínua, de borda a borda, na cor clara do risco.
- Barra do total: neutra até a primeira marcação; depois, beterraba cheia. É a única área forte da tela.
- Preço estimado: "~" e peso 400. Confirmado: peso 600. Sem preço: "Pôr preço" sublinhado, nunca R$ 0,00.
- F1 a F4 são folhas que sobem de baixo, com o nome do item ou da lista sempre visível.
### 1.3 Computador: a compra vira duas colunas
Motivo: a largura serve para ver o que falta e o que já foi ao mesmo tempo, não para esticar linhas.
- **A partir de 1200 px:** Suas listas e menu (224 px) | **A comprar** (flexível, mínimo 480) | **No carrinho** (400 px, faixa colorida até a base, com total e "Fechar compra"). O item riscado atravessa de uma coluna para a outra.
- F1 e F2 ocupam a terceira coluna no lugar do carrinho. A comprar não se mexe e o total continua no pé do painel.
- **900 a 1199 px:** listas (208) | uma coluna com os três grupos | painel (360) só quando aberto.
- **600 a 899 px (tablet):** uma coluna de até 640 px, linhas de 72 px, folhas centralizadas.
- Relatório largo: índice à esquerda (compras ou itens) e detalhe (T3/T4) à direita; a seleção é marcada com fundo e peso [skill: `directory`].
- Teclado: Enter adiciona e mantém o foco; setas percorrem; espaço marca; Esc fecha o painel e devolve o foco à linha [skill, em parte].
### 1.4 Cor principal: beterraba sobre branco e cinza frio
Motivo: vem do mercado sem o verde de sempre, e não usa vermelho puro, que diria "erro" ou "excluir".

| Papel | Claro | Escuro |
|---|---|---|
| Fundo externo | `#EDF0F2` | `#141113` |
| Superfície da lista | `#FFFFFF` | `#201B1E` |
| Faixa "No carrinho" | `#F4DCE6` | `#3A1428` |
| Texto | `#21171D` | `#F5EFF2` |
| Texto secundário | `#62565D` | `#BBAEB5` |
| Contorno de controle | `#83777E` | `#8A7D84` |
| Risco e círculo marcado | `#A3145B` | `#FF8FBC` |
| Barra do total (texto branco) | `#A3145B` | `#8F1550` |
| Preço subiu | `#874600` | `#F3B562` |
| Preço caiu | `#005F6B` | `#72CCD5` |
| Erro | `#B3200E` | `#FFA08F` |

- Todo texto passa de 5:1 nas três superfícies e os contornos de 3:1, nos dois temas [teste].
- Botões comuns (Adicionar, Salvar) usam a cor do texto como fundo. "Fechar compra" é branco com letra `#A3145B` sobre a barra colorida.
- "Subiu" e "caiu" sempre com palavra e valor. Beterraba nunca indica alta.
### 1.5 Tipografia: Instrument Sans, uma família só
Motivo: letra limpa e com caráter, legível a distância de braço; veio do sorteio da skill para `directory`.
- `"Instrument Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Pesos 400 a 700 (a fonte não passa de 700).
- **Ligar `font-variant-numeric: tabular-nums`:** os algarismos padrão têm larguras diferentes e os preços dançariam; a fonte traz os tabulares [teste].
- Escala: total do Relatório 40; total da compra 24; nome da lista 22; item 20; preço 17; apoio 15; mínimo 14. Campo com 16 ou mais, para o iPhone não dar zoom. Espaçamento natural [skill].
- Títulos de grupo em 15 px, peso 600, sem maiúsculas espaçadas [skill].
### 1.6 Relatório: resposta primeiro, prova depois
Motivo: são três perguntas (o que comprei, quanto compro, quanto subiu); painéis iguais lado a lado esconderiam as três.
- Abre com o gasto do período em 40 px e uma frase. Depois, itens com variação e, por fim, compras. Linhas alinhadas, sem cartões.
- Cada item diz: "Arroz: subiu R$ 0,50/kg (10%)" e, abaixo, mercado e datas (exemplo do critério 6 do fluxo).
- T4: linha na cor do texto com pontos cheios nos confirmados. Estimado é ponto vazado, fora da linha. O mercado vai escrito em cada registro.
- Gráfico só com dois preços comparáveis ou mais.
### 1.7 Textos principais
| Lugar | Texto |
|---|---|
| Primeira vez | **O que falta em casa?** Anote aqui. No mercado, toque no item para riscar. |
| Campo / botão | Anotar item / Adicionar |
| Grupos | A comprar · Não encontrados · No carrinho |
| Barra | R$ 84,30 / 2 estimados · 1 sem preço |
| Tudo marcado | **Tudo no carrinho.** Confira o total e feche a compra. |
| Fechar sem itens | Marque pelo menos um item para fechar a compra. |
| Item repetido | Leite já está na lista. **Aumentar quantidade** |
| Fechamento | **Fechar compra** / Mercado: … / O que faltou continua na lista. |
| Compartilhar | Vai uma cópia da lista, sem preços. O que cada um marcar não aparece para o outro. |
| Relatório vazio | **Feche a primeira compra** para ver quanto gastou. Os preços se comparam a partir da segunda. |
| Outro mercado | R$ 1,20 a mais que no Mercado X |
| Aviso do protótipo | Dados de exemplo |
## Alternativa: "O que falta fica grande"
**Ideia [opinião]:** em vez de ganhar cor, a tela perde peso. O pendente é grande e largo; ao ser riscado, encolhe e vira texto pequeno e estreito. No fim, a tela está quase vazia.
- **Composição:** pendentes em 26 px e linhas de 72 px; "No carrinho" em linhas de 48 px, 17 px, sem faixa colorida. No computador, pendentes à esquerda em duas colunas e carrinho compacto à direita.
- **Fonte:** `Archivo, system-ui, "Segoe UI", Roboto, sans-serif`. Largura 110 / peso 650 no pendente, 75 / 450 no riscado. Tem eixo de largura de 62 a 125 e números tabulares [teste].
- **Cor, claro:** fundo `#F4F5F7`, lista `#FFFFFF`, carrinho `#E3E6EB`, texto `#1B1D22`, secundário `#585D68`, contorno `#7E8490`, cobalto só nas ações `#1F4FD8`, subiu `#8A4300`, caiu `#17665A`.
- **Cor, escuro:** fundo `#15171B`, lista `#20232A`, carrinho `#0E1013`, texto `#F1F2F5`, secundário `#ABB1BD`, contorno `#767D8A`, ação `#8FB0FF`, subiu `#F3B562`, caiu `#74D0BF`. Erro e textos iguais aos da principal. Risco de 2 px na cor do texto.
- **Troca:** pendentes mais legíveis, mas cabem menos itens, a altura muda ao marcar, a fonte pesa cerca de 90 KB (contra 30 KB) e azul é menos próprio. **Recomendo a principal.**
## 2. Inegociável e preferência
**Inegociável**
- Um toque marca, sem abrir teclado nem folha; o risco começa no mesmo instante.
- Uma cor, um sentido: beterraba = já peguei. Só o nome é riscado.
- Total, campo e "Fechar compra" ao alcance durante a rolagem.
- Estimado, confirmado e sem preço distintos por texto ou sinal, não só por cor.
- Tela larga com A comprar e No carrinho lado a lado.
- Sem papel, recibo, verde-folha, legumes, creme com serifa, gradiente ou grade de cartões.
- Contraste, foco visível, alvos de 48 px e movimento reduzido.

**Preferência**
- Tom exato da beterraba, fonte, campo embaixo em vez de no topo, tempos da animação, cantos de 12 px e círculo em vez de quadrado.
## 3. Riscos e decisões pendentes
| Ponto | Tipo | Opção segura adotada |
|---|---|---|
| Aprovar principal ou alternativa | Decisão | Principal, "O risco" |
| Risco lido como "excluído" | Risco | ✓, título "No carrinho" e cor sem vermelho puro; testar com alguém |
| Total, campo e menu somam cerca de 168 px | Risco em telas baixas | Abaixo de 640 px de altura, o menu some ao rolar para baixo e volta ao rolar para cima |
| Espera de 1 s com várias marcações seguidas | Risco do fluxo | Reiniciar a espera e descer em grupo; vale confirmar com UX |
| Tocar no preço em vez da linha | Risco | 8 px sem ação entre os alvos; F1 fecha sem salvar |
| Tema escuro puxar para roxo | Risco | Manter o fundo quase neutro da tabela; a cor fica na faixa e na barra |
| Google Fonts bloqueado aqui; sem internet no mercado | Risco técnico | Embutir a fonte no HTML (arquivo latino e licença OFL em `assets/fonts/instrument-sans` da skill) |
| Seguir o tema do aparelho? | Decisão | Sim, sem criar uma tela de ajustes |
| Nome e marca do app | Decisão (D11) | "Lista de compras", sem logotipo inventado |

**Limites:** testei a linha, o risco, a faixa e a barra a 360 px nos dois temas, em um esboço descartado. O computador, o Relatório, as animações, a alternativa e o uso em aparelho real não foram testados. Não estudei apps concorrentes, passo que a skill sugere.
