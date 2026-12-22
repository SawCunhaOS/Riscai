# Fluxo: lista de compras de mercado

## 0. MUDANÇAS APROVADAS PELO USUÁRIO (vencem qualquer trecho abaixo que diga o contrário)

Prioridade declarada: **simplicidade para criar a lista e marcar o que foi pego.** Nada novo pode adicionar passo a essas duas ações.

**A. Registrar o mercado (muda D6).**
- Escolhido em F2 (Fechamento), já preenchido com o último usado naquela lista; trocar = tocar em outro mercado já usado ou digitar um novo. Nunca é perguntado ao anotar ou marcar. Pode ficar "Sem mercado". Corrigível em T3.
- Variação: compara com a compra confirmada anterior **no mesmo mercado**. Se não houver, compara com a última de outro mercado e diz isso ("em outro mercado"), sem chamar de aumento: "R$ 1,20 a mais que no Mercado X".
- T4 mostra o mercado de cada registro e o último preço em cada mercado. T3 e a lista de compras em T2 mostram o mercado.

**B. Várias listas (muda D7 e a regra 1).**
- O app abre direto na última lista usada, nunca num índice. O nome da lista no topo de T1 abre **F3 Suas listas**: trocar, criar, renomear, excluir (com Desfazer). Em tela larga, as listas ficam sempre visíveis ao lado.
- Criar lista = só o nome, e já cai nela com o campo de item pronto. Na primeira vez já existe uma lista vazia pronta para uso.
- Cada lista tem itens, carrinho e fechamento próprios. O histórico de preço do item é comum a todas. T2 reúne todas as listas; cada compra diz de qual lista veio.

**C. Compartilhar a lista (novo).**
- Botão em T1 abre **F4 Compartilhar**: prévia do texto, "Enviar" (menu do aparelho, WhatsApp etc.), "Copiar texto" e "Copiar link".
- [suposição] Compartilha uma **cópia** do momento: nome da lista e itens a comprar com quantidade. Não envia preços nem histórico. Quem recebe o link vê a lista e pode salvar como lista sua. Marcações não sincronizam entre aparelhos; a folha diz isso em uma frase.
- Lista vazia: Compartilhar explica que falta adicionar itens. Falha ao copiar: mostra o texto selecionável. No protótipo o link é de exemplo e isso é dito.

**D. Sem categorias ou corredores (D8 confirmado).** Itens na ordem anotada.

**Telas finais:** T1 Lista, T2 Relatório, T3 Detalhe da compra, T4 Histórico do item; folhas F1 Item, F2 Fechamento, F3 Suas listas, F4 Compartilhar. Menu: Lista e Relatório.

**Critérios de aceite novos**
23. **Dado** duas listas, **quando** a pessoa abre o app, **então** cai na última usada, e troca de lista com dois toques.
24. **Dado** a folha Suas listas, **quando** ela cria "Feira", **então** cai na lista Feira vazia com o campo pronto.
25. **Dado** uma compra em fechamento, **quando** ela não mexe no mercado, **então** vale o último usado naquela lista.
26. **Dado** um item com preço anterior só em outro mercado, **quando** ela vê a variação, **então** o texto diz que é outro mercado e não chama de aumento.
27. **Dado** uma lista com itens, **quando** ela toca em Compartilhar, **então** vê o texto exato que será enviado, sem preços.
28. **Dado** itens marcados em uma lista, **quando** ela troca de lista, **então** o carrinho e o total de cada uma ficam separados e preservados.

---

Leitura: **[suposição]** marca o que não veio do briefing. Num título ou cabeçalho de tabela, vale para tudo o que está abaixo dele. Os valores em R$ são ilustrativos.

## 1. Quem usa, o que dispara e o que conta como concluído

- **Quem:** quem faz a compra da casa, uma pessoa por vez, com o celular em uma mão.
- **Disparos [suposição]:** acabou algo em casa (anotar); chegou ao mercado (marcar); passou no caixa (fechar); quer saber se está pagando mais (relatório).

| Tarefa | Concluída quando |
|---|---|
| Montar a lista | O item aparece na lista, já salvo |
| Comprar | O item está marcado como comprado, com ou sem preço |
| Fechar a compra | A compra está no histórico e o que faltou tem destino claro |
| Ver o relatório | A pessoa vê quanto gastou, quanto compra de cada item e quanto o preço variou |

### Regras que sustentam o fluxo [suposição]

1. **Cada lista é contínua (várias listas, ver seção 0.B).** Não há "modo mercado": a mesma tela serve para anotar em casa e marcar no corredor. A compra começa na primeira marcação.
2. **Marcar é um toque e nunca abre teclado.** Tocar na linha marca ou desmarca. O preço é outro alvo na linha e abre a folha do item.
3. **Preço tem três situações.** *Confirmado*: a pessoa salvou o preço nesta compra, mesmo que igual ao anterior. *Estimado*: repetido da última compra, exibido com "~". *Sem preço*: nunca informado.
   - Confirmado entra no gasto e na variação.
   - Estimado entra no gasto, com aviso, e **não** entra na variação. Sem isso, marcar sem olhar o preço viraria "não subiu".
   - Sem preço não vale R$ 0,00: fica fora da soma, e o total diz quantos faltam.
4. **Unidade ou kg.** Por unidade: quantidade inteira × preço da embalagem. Por kg: peso (3 casas) × preço por kg. O peso planejado vale como "~" até ser confirmado.
5. **Comparação justa.** Item por unidade aceita tamanho da embalagem, opcional (g, kg, ml, L ou nº de unidades). A variação compara sempre R$/kg, R$/L ou R$/un, nunca o preço da embalagem.
   - Embalagem igual, ou não informada em nenhuma das duas compras: compara o preço por unidade.
   - Informada em só uma delas, ou medidas de tipos diferentes (kg e L, kg e un): não calcula e diz o motivo.
6. **Variação** = último preço confirmado contra o confirmado anterior do mesmo item. O detalhe também mostra desde o primeiro registro.
7. **Compra fechada é uma cópia.** Mudar o preço na lista não altera compras antigas; só uma correção feita dentro da própria compra altera.

## 2. Diagramas por tarefa [suposição]

### 2.1 Montar a lista

```mermaid
flowchart TD
  A([Abre o app]) --> B[Lista] --> C[Digita o nome do item] --> D{Nome vazio?} -- Sim --> C
  D -- Não --> E{Já está na lista?} -- "Sim, pendente" --> F[Destaca a linha e oferece aumentar a quantidade]
  E -- "Sim, no carrinho" --> F
  E -- Não --> G{Já foi comprado antes?} -- Sim --> H[Adiciona com última quantidade, unidade e preço estimado]
  G -- Não --> I[Adiciona com 1 un, sem preço]
  F --> J{Salvou no aparelho?}
  H --> J
  I --> J -- Não --> K[Avisa e mantém o texto digitado] --> C
  J -- Sim --> L([Item na lista, campo pronto para o próximo])
```

### 2.2 Comprar no mercado

```mermaid
flowchart TD
  A([No corredor]) --> B{Achou o item?} -- Sim --> C[Um toque na linha] --> D[Vai para No carrinho e o total muda]
  D --> E{Quer ajustar preço ou quantidade?} -- Não --> F([Próximo item])
  E -- Sim --> G[Toca no preço e abre a folha do item] --> H{Valor válido?} -- Não --> I[Erro ao lado do campo, sem apagar o digitado] --> G
  H -- Sim --> J{Muito diferente do último?} -- Sim --> K[Pergunta na folha: é isso mesmo?] -- Corrigir --> G
  K -- Manter --> L[Salva como confirmado]
  J -- Não --> L --> F
  B -- Não --> M[Folha do item: Não encontrei] --> N[Vai para Não encontrados, fora do total] --> O{Achou depois?} -- Sim --> C
  O -- Não --> F
  P([Viu algo fora da lista]) --> Q[Adiciona pelo mesmo campo] --> C -. marcou errado .-> R[Toca de novo e volta a pendente com os valores] --> F
```

### 2.3 Fechar a compra

```mermaid
flowchart TD
  A([Toca em Fechar compra]) --> B{Há item no carrinho?} -- Não --> C[Explica: marque ao menos um item] --> Z([Volta à Lista])
  B -- Sim --> D[Fechamento: data, total e avisos] --> E{Há preços estimados ou em falta?} -- Sim --> F{O que fazer?}
  F -- "Os estimados estão certos" --> G[Viram confirmados]
  F -- "Preencher um item" --> H[Folha do item] --> D
  F -- "Fechar assim" --> I
  G --> I
  E -- Não --> I{Sobraram itens?} -- Sim --> J[Continuam na lista, salvo os que a pessoa tirar]
  I -- Não --> K[Confirma]
  J --> K --> L{Salvou?} -- Não --> M[Mantém o carrinho e oferece tentar de novo] --> K
  L -- Sim --> N([Detalhe da compra, com Desfazer])
  D -- Voltar --> Z
```

### 2.4 Ver o relatório e corrigir um preço

```mermaid
flowchart TD
  A([Toca em Relatório]) --> B{Quantas compras fechadas?} -- Nenhuma --> C[Explica o que vai aparecer e leva à Lista]
  B -- Uma --> D[Mostra gasto e quantidades, sem variação]
  B -- "Duas ou mais" --> E[Gasto, compras e itens com variação]
  D --> F{O que quer ver?}
  E --> F -- Um item --> G[Histórico do item: quantidade e preço por medida]
  F -- Uma compra --> H[Detalhe da compra]
  G -- Toca num registro estranho --> H --> I{Preço errado?} -- Não --> J([Volta ao Relatório])
  I -- Sim --> K[Corrige na folha do item] --> L{Valor válido?} -- Não --> K
  L -- Sim --> M[Recalcula total e variação, com Desfazer] --> J
```

## 3. Telas [suposição]

Quatro telas e duas folhas. Navegação principal com dois destinos: **Lista** e **Relatório**. [suposição]

| # | Tela | Por que existe | O que leva à próxima |
|---|---|---|---|
| T1 | **Lista** (inicial) | Anotar, marcar e ver o total sem trocar de tela. Grupos: A comprar, Não encontrados, No carrinho | Preço da linha → F1; Fechar compra → F2; Relatório → T2 |
| F1 | **Folha do item** | Único lugar para mudar quantidade, unidade/kg, embalagem e preço, dizer "Não encontrei" ou tirar da lista. Também corrige item de compra fechada, sem as ações de lista | Salvar ou fechar → tela de origem |
| F2 | **Fechamento** | Último momento, ainda com a nota na mão, para resolver preços duvidosos e decidir sobre o que sobrou | Confirmar → T3; voltar → T1 |
| T2 | **Relatório** | Responde às três perguntas: o que comprei, quanto compro, quanto subiu. Reúne resumo do período, compras e itens | Compra → T3; item → T4 |
| T3 | **Detalhe da compra** | Prova o que foi comprado e permite corrigir valor, corrigir data ou excluir a compra | Item → F1; voltar → origem |
| T4 | **Histórico do item** | Mostra quantidade e preço por medida ao longo do tempo, com a embalagem de cada compra | Registro → T3; voltar → T2 |

**Telas largas [suposição]:** F1 e F2 viram painel ao lado da lista, que continua visível; T3 e T4 abrem ao lado de T2.

**Interação que define o fluxo [suposição]:**
- Ao marcar, a linha muda na hora e só depois de cerca de 1 s desce para "No carrinho", para não trocar de lugar sob o dedo. Toque nesse intervalo desmarca.
- A resposta à marcação não depende só de cor: há ícone de marcado e texto riscado ou rótulo.
- O total fica sempre visível na parte de baixo, ao lado de "Fechar compra": "R$ 84,30 · 2 estimados · 1 sem preço".
- F1 abre sem teclado; ele só sobe ao tocar no campo. Preço usa teclado numérico e preenche pelos centavos (590 → R$ 5,90).
- F1 mostra ao vivo o preço por medida e o total do item. Fechar sem salvar um valor alterado pergunta se quer salvar.
- "Muito diferente" = pelo menos o dobro, ou no máximo a metade, do último preço por medida. Avisa, nunca bloqueia.

## 4. Estados por tela [suposição]

**Valem em todas:** *Sem internet*: nada é bloqueado; aviso discreto "Sem internet. Sua lista continua salva neste aparelho." *Sem permissão*: o app não pede nenhuma; o equivalente é o navegador bloquear o armazenamento: "Este aparelho não está deixando salvar. Se fechar o app, a lista se perde", com Tentar de novo. *Carregando*: leitura local; se passar de cerca de 300 ms, mostra a estrutura da tela, nunca um "vazio" falso.

| Tela | Primeira vez | Vazio | Erro | Sucesso |
|---|---|---|---|---|
| T1 Lista | Campo de adicionar em evidência e uma frase: anote, marque no mercado, acompanhe os preços | Após fechar tudo: campo + itens já comprados para repor com um toque. Tudo marcado: "Tudo no carrinho", destaque para fechar | Não leu os dados: Tentar de novo, sem apagar nada. Não salvou a marcação: a linha volta e avisa | Linha marcada e total atualizado; sem mensagem |
| F1 Folha do item | Sem último preço: campo vazio, sem "R$ 0,00" | Preço vazio é aceito (sem preço); embalagem é opcional | Quantidade zero ou preço zero: erro no campo, digitado preservado | Volta à origem com o valor novo |
| F2 Fechamento | Uma linha diz que o que sobrou continua na lista | Sem itens no carrinho não abre; T1 explica o motivo | Não salvou: carrinho intacto, Tentar de novo. Data futura: erro no campo | Abre T3 com "Compra fechada" e Desfazer |
| T2 Relatório | Igual ao vazio | Sem compras: diz o que vai aparecer e leva à Lista. Período sem compras: oferece ver tudo | Uma parte falhou: mostra o resto e Tentar de novo naquela parte | Resumo, compras e itens |
| T3 Compra | — | Não ocorre; se tirar o último item, oferece excluir a compra | Compra não encontrada: volta ao Relatório | Correção refaz os números e oferece Desfazer |
| T4 Item | Um registro: preço e quantidade; "A variação aparece na próxima compra com preço confirmado" | Só preços estimados ou nenhum: mostra a quantidade e explica a falta do preço | Medidas incompatíveis: mostra os dois preços e o motivo de não comparar | Variação com valor, % e as duas datas |

**Casos particulares**
- *Relatório com uma compra:* mostra gasto e quantidades normalmente. Não exibe "0%", seta nem gráfico de um ponto só.
- *Preço caiu ou ficou igual:* diz "caiu" ou "igual"; o relatório não mostra só altas.
- *Nome longo:* até duas linhas em T1, completo em F1; preço e área de marcar nunca encolhem.
- *Lista longa:* o total e o campo de adicionar continuam ao alcance durante a rolagem.
- *Excluir compra:* pede confirmação e informa que os números do relatório mudam.
- *Dados fictícios (briefing):* o protótipo os identifica como exemplo em T1 e T2.

## 5. Parar no meio e voltar depois [suposição]

Cada marcação e cada F1 salva são gravadas na hora; não existe botão "salvar lista".

| Onde parou | Ao voltar |
|---|---|
| Digitando um item em T1 | O texto não adicionado continua no campo |
| No mercado, no mesmo dia (tela bloqueou, atendeu ligação) | Mesma lista, mesmas marcações e mesma posição; sem perguntas |
| Com F1 aberta e valor não salvo | F1 reabre com o valor digitado, sinalizado como não salvo |
| Em F2, antes de confirmar | Volta para T1, com o carrinho intacto e nada fechado |
| Saiu do mercado sem fechar e abriu em outro dia | Aviso em T1: "Compra de 12/12 ainda aberta, 8 itens no carrinho". Opções: Fechar com essa data, Continuar comprando, Desmarcar tudo (com confirmação) |
| Meses sem abrir | A lista permanece; nada é fechado, apagado ou desmarcado sozinho |

A data da compra é a da primeira marcação e pode ser trocada em F2 ou T3.

## 6. Critérios de aceite [suposição]

**Caminho principal**
1. **Dado** a lista vazia, **quando** a pessoa digita "Arroz" e confirma, **então** Arroz aparece em "A comprar" com 1 un e o campo fica pronto para outro item.
2. **Dado** um item pendente, **quando** ela toca uma vez na linha, **então** ele fica comprado, o total muda e nenhum teclado ou folha se abre.
3. **Dado** um item cujo último preço foi R$ 5,90, **quando** é marcado sem abrir F1, **então** entra no total como "~ R$ 5,90" e o rodapé conta 1 estimado.
4. **Dado** um item por kg, **quando** ela salva 1,200 kg a R$ 8,00/kg, **então** o item vale R$ 9,60.
5. **Dado** 3 itens no carrinho, 1 pendente e 1 não encontrado, **quando** ela fecha sem mexer no resto, **então** a compra guarda os 3, e os outros 2 voltam a "A comprar" na lista.
6. **Dado** arroz de 5 kg a R$ 25,00 numa compra e de 2 kg a R$ 11,00 na seguinte, ambos confirmados, **quando** ela abre T4, **então** vê R$ 5,00/kg → R$ 5,50/kg, alta de 10%, e as duas embalagens.
7. **Dado** duas compras de um item, com 2 pacotes de 5 kg e 1 de 2 kg, **quando** ela abre T4, **então** a quantidade total é 12 kg.
8. **Dado** um item fora da lista, **quando** ela o adiciona durante a compra e toca na linha, **então** ele entra no carrinho e no total como os demais.

**Falhas e desvios**
9. **Dado** um item marcado por engano, **quando** ela toca de novo, **então** volta a pendente com quantidade e preço mantidos, e o total diminui.
10. **Dado** um item sem preço, **quando** é marcado, **então** a marcação vale, o total não muda e o rodapé conta 1 sem preço.
11. **Dado** último preço de R$ 5,90, **quando** ela digita R$ 59,00, **então** F1 pergunta se está certo e permite manter ou corrigir.
12. **Dado** preço zero ou quantidade zero, **quando** ela tenta salvar, **então** o erro aparece junto do campo e o que digitou permanece.
13. **Dado** "Leite" já pendente, **quando** ela adiciona "leite", **então** não surge linha repetida e o app oferece aumentar a quantidade.
14. **Dado** nenhum item marcado, **quando** ela toca em Fechar compra, **então** nada é fechado e o app diz o que falta.
15. **Dado** uma compra fechada com R$ 59,00, **quando** ela corrige para R$ 5,90 em T3, **então** total e variação são refeitos, as outras compras não mudam e há Desfazer.
16. **Dado** uma compra fechada, **quando** o preço do item muda na lista atual, **então** a compra fechada continua igual.
17. **Dado** só uma compra registrada, **quando** ela abre T2, **então** vê gasto e quantidades, sem percentual, com a explicação de quando a variação aparece.
18. **Dado** um preço estimado na última compra, **quando** ela vê a variação, **então** ele não é usado e o registro aparece como estimado.
19. **Dado** embalagem informada em só uma das compras, **quando** ela abre T4, **então** não há percentual e o app oferece informar o tamanho que falta.
20. **Dado** que está sem internet, **quando** marca, edita ou fecha a compra, **então** tudo funciona e fica salvo no aparelho.
21. **Dado** que salvar o fechamento falhou, **quando** o erro aparece, **então** o carrinho está intacto e tentar de novo não cria compra duplicada.
22. **Dado** uma compra aberta de outro dia, **quando** ela abre o app, **então** pode fechar com a data original, continuar ou desmarcar tudo.

## 7. Decisões pendentes

| # | Decisão | Opção recomendada |
|---|---|---|
| D1 | O que fazer com o que não foi comprado ao fechar? | Continua na lista por padrão, com opção de tirar item a item |
| D2 | Marcar sem informar preço repete o último? | Sim, como estimado: soma no gasto, mas não na variação |
| D3 | "Quanto subiu" compara com o quê? | Com a compra anterior; T4 mostra também desde o primeiro registro |
| D4 | Pedir o tamanho da embalagem? | Opcional em F1 e lembrado nas próximas compras |
| D5 | Correção em compra já fechada altera o relatório? | Sim, só naquela compra e com Desfazer |
| D6 | Registrar em qual mercado foi a compra? | DECIDIDO: sim (seção 0.A) |
| D7 | Uma lista ou várias (mês, feira)? | DECIDIDO: várias (seção 0.B) |
| D8 | Agrupar por corredor ou categoria? | DECIDIDO: não; ordem em que foi anotado |
| D9 | Para peso, digitar R$/kg ou o total da etiqueta? | R$/kg e peso, com o total calculado; avaliar a etiqueta depois |
| D10 | Os dados ficam só no aparelho; e se ele for perdido? | Aceitar no protótipo; prever cópia de segurança no app definitivo |
| D11 | Nome do app | Usar "Lista de compras" como provisório |
