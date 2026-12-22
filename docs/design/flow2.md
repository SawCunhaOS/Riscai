# Fluxo 2: de lista com relatório para app completo
Complementa flow.md: regras, folhas F1 a F4 e critérios 1 a 28 continuam. Onde houver conflito de navegação, vale este arquivo. Nome "Risca" e slogan "Anotou, pegou, riscou." são provisórios. **[suposição]** num título vale para tudo abaixo dele.
## 1. Mapa de navegação [suposição]
Quatro destinos, cada um responde a uma pergunta: **Lista** (o que falta pegar?), **Compras** (quanto gastei e onde?), **Preços** (o que subiu e quanto compro?), **Ajustes** (como cuido do app e dos dados?).
```mermaid
flowchart TD
  F7["F7 Boas-vindas / Como funciona"] -- primeira visita --> L
  L["Lista #lista"] --> F3[F3 Suas listas] & F4[F4 Compartilhar] & F1[F1 Item] & F2[F2 Fechamento]
  F2 -- fechou --> CD["Compra #compra-ID"]
  C["Compras #compras"] --> CD & F5[F5 Exportar]
  P["Preços #precos"] --> I["Item #item-ID"]
  I <--> CD
  CD -- corrigir preço --> F1
  A["Ajustes #ajustes"] --> F5 & F6[F6 Restaurar] & F7
  L --- C --- P --- A
```
| O quê | Onde fica | Por quê |
|---|---|---|
| Seletor de lista | Nome da lista, no topo da Lista. Em tela larga, listas sempre na lateral; tocar numa delas abre a Lista | Só a Lista depende dela; Compras e Preços reúnem todas |
| Tema (Automático, Claro, Escuro) | Ajustes. Em tela larga, também um botão na lateral | No celular, o topo da Lista fica só com nome e Compartilhar |
| Instalar | Ajustes, sempre. Faixa dispensável em Compras, só depois da primeira compra própria fechada | Nunca aparece durante anotar ou marcar |
| Exportar (CSV, texto) | F5, aberta em Compras (com o filtro atual) ou em Ajustes (tudo) | Atalho onde a pessoa já olha os números |
| Backup, restaurar, apagar tudo | Ajustes, grupo "Seus dados" | Ações raras e de peso, longe da Lista |
| Como funciona | Ajustes; reabre F7 | Mesmo conteúdo das boas-vindas, sem duas versões |
| Sobre e privacidade | Fim de Ajustes, texto na própria tela | Curto demais para virar outra tela |
### Rotas e Voltar
- Sem hash, desconhecido ou ID que não existe: vai para o destino pai (`#lista`, `#compras`, `#precos`). ID inexistente avisa "Compra não encontrada" ou "Item não encontrado".
- **Voltar do aparelho**, nesta ordem: fecha a folha aberta; volta do detalhe à tela de origem; volta de qualquer aba à Lista; na Lista, sai do app. Trocar entre abas não empilha histórico.
- F1 aberta a partir de F2: Voltar retorna a F2. F1 com valor não salvo: Voltar faz a pergunta de salvar, sem fechar. Voltar durante a pergunta retorna à edição.
- A seta da tela e o X da folha fazem o mesmo que o Voltar, sem deixar passo fantasma. Detalhe aberto direto por endereço: a seta leva ao pai.
- Ao voltar de um detalhe, filtro, busca, rolagem e foco estão como antes. Folhas não têm rota própria; recarregar reabre a tela de baixo (F1 mantém a retomada da v1). Cada rota tem título próprio: "Compras · Risca".
## 2. Telas [suposição]
### T1 Lista `#lista`
- **Propósito:** anotar e marcar. O app sempre abre aqui.
- **Ordem:** nome da lista e Compartilhar; avisos; campo Anotar item; A comprar; Não encontrados; No carrinho; total e Fechar compra; abas.
- **Segue para:** F1 a F4; compra fechada abre `#compra-ID`. **Muda:** só o topo e as abas. Nenhum passo, busca ou filtro novo. O selo de exemplo vira a faixa da seção 3.4.
### T2 Compras `#compras`
- **Propósito:** quanto gastei, quando e em qual mercado.
- **Ordem:** título e Exportar; faixa Instalar (quando couber); período; mercado; total gasto com nº de compras e avisos de estimado ou sem preço; compras por mês, com subtotal do mês. Cada linha: mercado, data, lista, nº de itens, total.
- **Segue para:** compra → T3; Exportar → F5. **Muda:** é a metade "gasto e compras" do Relatório. Filtro de mercado e subtotal por mês são novos.
### T5 Preços `#precos`
- **Propósito:** o que mudou de preço e quanto compro de cada item.
- **Ordem:** título; buscar item; período e mercado; ordem (Mais subiu, Mais comprado, A a Z); uma linha por item com nome, variação, último preço por medida e quantidade no período.
- **Segue para:** item → T4. **Muda:** junta "O que mudou de preço" e "Quanto você compra" numa lista só, com cada item uma vez. A busca é nova.
### T3 Compra `#compra-ID` e T4 Item `#item-ID`
- Conteúdo da v1. **Muda:** têm endereço, seta de voltar e a aba de origem fica ativa (vindo da Lista ou por endereço: Compras em T3, Preços em T4). Em tela larga continuam ao lado da lista de origem.
### T6 Ajustes `#ajustes` (nova)
- **Propósito:** cuidar da aparência, do app no aparelho e dos dados. **Segue para:** F5, F6, F7. Baixar backup age na hora, sem folha.
- **Ordem:** Aparência (tema); No seu aparelho (Instalar, situação sem internet); Seus dados (Exportar, Baixar backup com a data do último, Restaurar backup); Ajuda (Como funciona, Ver com dados de exemplo ou Sair do exemplo); Sobre e privacidade (nome, versão, slogan, "Sem cadastro. Listas e compras ficam só neste aparelho; quem limpar os dados do navegador apaga tudo. O backup não tem senha: quem tiver o arquivo lê suas compras."); por último e separado, Apagar tudo.
### Folhas novas
| Folha | Conteúdo em ordem | Fecha com |
|---|---|---|
| F5 Exportar | O que vai sair (período, mercado, nº de compras); Planilha (CSV); Resumo em texto, com prévia, Enviar e Copiar | Arquivo baixado ou texto enviado; a folha fica aberta e confirma |
| F6 Restaurar | Escolher arquivo ou colar o conteúdo; conferência (data do backup, nº de listas e compras, lado a lado com o que há hoje); Baixar backup do atual; Substituir | Vai à Lista, com Desfazer |
| F7 Boas-vindas / Como funciona | Uma tela: ícone, nome, slogan; três linhas (anote, risque ao pegar, veja o que subiu); uma frase de privacidade; Começar minha lista; Ver com dados de exemplo | Primeira visita: Lista com o campo focado. Reaberta: botão Entendi, volta a Ajustes |
### Busca e filtros
| Onde | O que há | Regra |
|---|---|---|
| Lista, Ajustes | Nada | O campo de anotar já aponta item repetido |
| Compras e Preços | Período e mercado, os mesmos nas duas abas | Mercado só aparece com 2 ou mais mercados usados ("Sem mercado" entra se houver). Ao reabrir o app: 3 meses, todos |
| Preços | Buscar item | Só aparece com 8 itens ou mais. Ignora acento e maiúscula, filtra ao digitar |

Período decide quais itens aparecem e a quantidade; a variação é sempre a do último preço confirmado contra o anterior. Com um mercado escolhido, compara só compras daquele mercado.
## 3. Fluxos novos [suposição]
### 3.1 Primeira visita
```mermaid
flowchart TD
  A([Abre o app]) --> B{Já viu ou já tem dados?} -- Sim --> L[Lista]
  B -- Não --> W[F7 em uma tela] -- "Começar, X ou Voltar" --> V[Lista própria vazia, campo focado]
  W -- Ver exemplo --> E[Modo exemplo, com faixa] -- Sair do exemplo --> V
```
### 3.2 Restaurar backup
```mermaid
flowchart TD
  A([Restaurar backup]) --> B[Escolhe arquivo ou cola] --> C{É um backup válido?}
  C -- Não --> D["Diz o motivo, dados atuais intactos"] --> B
  C -- Sim --> E{Há dados próprios?} -- Não --> G[Restaurar]
  E -- Sim --> F["Compara backup e atual, oferece baixar o atual"] -- Substituir --> G
  F -- Cancelar --> Z([Ajustes, nada mudou])
  G --> H{Gravou?} -- "Não, dados atuais intactos" --> G
  H -- Sim --> J([Lista restaurada, com Desfazer])
```
Substitui por inteiro, não mistura: juntar duplicaria compras e distorceria a variação. O tema não muda.
### 3.3 Instalar e apagar tudo
```mermaid
flowchart TD
  A([Instalar]) --> B{Situação} -- Navegador oferece --> C[Pedido do navegador] --> D{Aceitou?} -- Sim --> E(["Instalado, opção e faixa somem"])
  D -- Não --> F(["Continua em Ajustes, a faixa não volta"])
  B -- iPhone ou iPad --> G([Passos: Compartilhar, Adicionar à Tela de Início])
  B -- Indisponível --> H([Diz o motivo e que o app segue funcionando no navegador])
  P([Apagar tudo]) --> Q[Mostra o que some: listas, compras, preços. Oferece baixar backup] --> R{Confirma?} -- Não --> S([Ajustes])
  R -- "Apagar tudo" --> T([Lista vazia, sem boas-vindas, com Desfazer])
```
### 3.4 Dados de exemplo e dados próprios
- São dois conjuntos separados no aparelho. Entrar no exemplo não toca nos dados próprios; sair volta a eles.
- No exemplo, todas as telas mostram a faixa "Dados de exemplo · Sair do exemplo". Se a pessoa mudou algo no exemplo, sair avisa que essas mudanças não vão para a lista dela.
- No exemplo, Baixar backup, Restaurar e Apagar tudo ficam indisponíveis, com o motivo e o botão Sair do exemplo. Exportar funciona, com "exemplo" no nome do arquivo e no texto.
- Dados da v1 marcados como exemplo passam para o conjunto de exemplo, sem apagar nada; os demais seguem como próprios e não veem boas-vindas.
## 4. Estados novos por tela [suposição]
| Tela | Situação | O que mostra e o que dá para fazer |
|---|---|---|
| Todas | Mudança feita em outra aba aberta | Recarrega os dados antes de aceitar novo toque; nunca grava por cima. Folha aberta com rascunho o mantém |
| Lista | Primeira vez, vazia | "Sua lista está pronta." e o campo. Sem exemplo misturado |
| Compras, Preços | Sem compra fechada | Diz o que vai aparecer; botões Ir para a lista e Ver com dados de exemplo. Filtros e Exportar escondidos |
| Compras, Preços | Filtro sem resultado | "Nenhuma compra no Mercado X nos últimos 30 dias." com Limpar filtros |
| Preços | Busca sem resultado | Se o item existe fora do filtro: "Café aparece em outro período ou mercado", com Ver tudo. Se não: "Você ainda não comprou café" |
| Preços | Uma compra só | Itens e quantidades sem variação; ordem inicial Mais comprado |
| F5 | Download bloqueado (página dentro de outra) | "Não deu para baixar aqui." e o conteúdo selecionável com Copiar |
| F5 | CSV | Abre certo em planilha brasileira: ponto e vírgula, vírgula decimal, acentos. Coluna diz confirmado, estimado ou sem preço. Texto começado por =, +, - ou @ sai como texto, não fórmula |
| Ajustes | Nunca fez backup / fez | "Nenhum backup ainda" / "Último backup: 12/12/2026". Só diz que baixou quando o download foi iniciado |
| Ajustes | Sem dados próprios | Exportar, backup e apagar dizem "Ainda não há dados"; Restaurar funciona |
| Ajustes | Dados do aparelho ilegíveis | Baixar o conteúdo bruto antes de tudo; Restaurar e Apagar tudo liberados, com aviso de que substituem. Se o aparelho não deixa salvar, Restaurar avisa que vale só até fechar o app |
| F6 | Arquivo inválido | Mensagem por motivo: não é um backup do app; está incompleto ou danificado; foi feito numa versão mais nova; está vazio. Sempre "Seus dados não mudaram" e Escolher outro |
| F6 | Gravação falhou ou faltou espaço | Atual intacto, arquivo ainda escolhido, Tentar de novo |
| Instalar | Já instalado / protótipo / navegador sem suporte | Some / "Funciona quando o app for publicado" / "Este navegador não instala. Você pode usar por aqui." |
| Instalar | iPhone com dados já anotados | Lembra de baixar o backup antes: o app instalado pode começar vazio (confirmar em aparelho) |
| F2 | Fechou sem confirmar e reabriu | Mercado, data e itens a tirar como estavam. O rascunho some ao fechar a compra ou desmarcar tudo |

Desfazer de restaurar, apagar e excluir vale até a próxima mudança ou até fechar o app; o texto da confirmação diz isso.
## 5. Critérios de aceite [suposição]
### Navegação, boas-vindas e exemplo
29. **Dado** o app com dados, **quando** abre sem endereço, **então** cai em `#lista`, na última lista, sem boas-vindas.
30. **Dado** qualquer tela, **quando** toca numa aba, **então** endereço, título e aba ativa mudam juntos e recarregar mantém a tela.
31. **Dado** uma folha aberta, **quando** usa o Voltar do aparelho, **então** só a folha fecha; com valor não salvo em F1, vem antes a pergunta.
32. **Dado** Preços → item → compra, **quando** usa Voltar duas vezes, **então** passa pelo item e chega a Preços com filtro, busca e rolagem iguais.
33. **Dado** que passou por Compras, Preços e Ajustes, **quando** usa Voltar, **então** vai à Lista, e o próximo Voltar sai do app.
34. **Dado** `#compra-ID` de uma compra que não existe, **quando** abre, **então** cai em Compras com o aviso.
35. **Dado** a primeira visita, **quando** toca em Começar minha lista, **então** com um toque está na lista vazia, com o campo focado; depois, a tela não volta sozinha.
36. **Dado** dados próprios, **quando** entra no exemplo e sai, **então** os dados próprios estão idênticos.
37. **Dado** o modo exemplo, **quando** abre Ajustes, **então** backup, restaurar e apagar estão indisponíveis, com o motivo.
### Compras e Preços
38. **Dado** compras em dois mercados, **quando** filtra um em Compras, **então** total, subtotais e compras são só dele, e Preços abre com o mesmo filtro.
39. **Dado** 8 itens ou mais, **quando** busca "cafe", **então** aparece "Café".
40. **Dado** um item comprado só há 6 meses e período de 30 dias, **quando** o busca, **então** a tela diz que está fora do filtro e oferece Ver tudo.
41. **Dado** um item com variação e quantidade, **quando** abre Preços, **então** ele ocupa uma única linha com as duas informações.
### Exportar, backup e restaurar
42. **Dado** um filtro em Compras, **quando** exporta CSV, **então** saem só as compras filtradas, uma linha por item, e a soma bate com o total da tela.
43. **Dado** um backup baixado, **quando** apaga tudo e o restaura, **então** listas, carrinho, compras, mercados e preços voltam iguais.
44. **Dado** um arquivo inválido, **quando** tenta restaurar, **então** vê o motivo e nenhum dado muda.
45. **Dado** dados existentes, **quando** escolhe um backup válido, **então** vê os números dos dois lados e nada muda antes de Substituir.
46. **Dado** que acabou de restaurar, **quando** toca em Desfazer, **então** volta exatamente ao que havia antes.
47. **Dado** que a gravação da restauração falhou, **quando** o erro aparece, **então** os dados anteriores estão inteiros.
48. **Dado** Apagar tudo, **quando** cancela, **então** nada muda; **quando** confirma, **então** a Lista fica vazia, sem rascunhos, o tema é mantido e há Desfazer.
### Instalar, tema e pendências da v1
49. **Dado** um navegador que não instala, **quando** abre Ajustes, **então** lê o motivo e não há botão sem efeito.
50. **Dado** a faixa Instalar dispensada, **quando** volta outro dia, **então** ela não reaparece e a opção segue em Ajustes.
51. **Dado** o tema escolhido, **quando** recarrega, **então** ele vale desde a abertura, sem piscar o outro.
52. **Dado** um mercado novo digitado em F2, **quando** fecha a folha ou o app e reabre F2, **então** o mercado, a data e as escolhas estão lá (M7).
53. **Dado** o uso por teclado, **quando** usa Desmarcar, Continuar, Desfazer, Dispensar ou exclui a única lista, **então** o foco fica em elemento visível; no toque, o teclado não abre (M5).
54. **Dado** a v2, **quando** anota ou marca um item, **então** gasta os mesmos toques da v1.
## 6. Decisões pendentes [suposição]
| # | Decisão | Opção adotada |
|---|---|---|
| D12 | Nome e slogan | "Risca" e "Anotou, pegou, riscou.", provisórios; disponibilidade não verificada |
| D13 | A primeira abertura traz exemplo ou lista vazia? | Vazia. Exemplo só a pedido, separado dos dados próprios. A v1 abria com exemplo: os testes antigos devem entrar no modo exemplo |
| D14 | Restaurar substitui ou junta? | Substitui, com comparação, backup do atual e Desfazer |
| D15 | O link de compartilhar passa a funcionar? | Continua de exemplo; texto e WhatsApp já servem. Sem servidor, a lista teria de ir dentro do link, e falta o endereço publicado |
| D16 | Exportar em PDF? | Não; CSV e texto cobrem o pedido |
| D17 | Lembrar de fazer backup? | Só mostra a data em Ajustes; sem lembrete |
| D18 | Proteger o backup com senha? | Não; Ajustes avisa que quem tiver o arquivo lê suas compras |
