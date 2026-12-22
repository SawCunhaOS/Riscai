# UX 2: o que é novo no app completo
**[S]** = skill ui-ux-pro-max (busca ou guia de referência). **[F]** = flow2.md. **[O]** = opinião minha, não testada com pessoas. O que não está aqui segue ux.md e DESIGN.md. Nenhuma tela foi mudada.

**Busca.** Serviram: abas, voltar, foco ao trocar de rota, chips, barras, linha, pular apresentação, confirmar e desfazer, busca vazia. Sem resultado: "file import" (usei as regras de erro de arquivo/campo) e "banner dismiss"; as faixas são [O]. Descartados: uma cor por barra e ordem decrescente (mês pede ordem de tempo), zoom, trilha de navegação, "0 resultados", Ajustes por busca genérica.

## 1. Recomendações, em ordem de impacto
### N1. Navegação e Voltar previsíveis
- Quatro abas, sempre com ícone e rótulo, na mesma ordem e lugar [S: até 5]. Ativa por forma + peso + `aria-current="page"`, não só cor [S]. São links em `<nav aria-label="Principal">`, não `role="tab"` [O].
- No celular: 56 px de altura mais a área segura, rótulo de 12 a 13 px (exceção ao mínimo de 14), ícone de 24. Alvo = 1/4 da largura. Sem selo de contagem nas abas [O].
- **Tocar na aba ativa:** no detalhe, volta à raiz da aba; na raiz, rola ao topo e foca o título. Não limpa filtro nem busca. Na Lista, não foca o campo (abriria o teclado) [O].
- Voltar segue a ordem do flow2 §1. Como fazer [O]: Lista é a base; Lista → aba empilha; aba → aba substitui; aba → Lista volta, sem empilhar. Folha empilha uma entrada sem mudar o endereço; X, Esc e véu chamam o mesmo caminho. F2 → F1 troca o conteúdo e empilha mais uma.
- Ao voltar: rolagem, filtro, busca e foco na linha de onde saiu [F, S: state-preservation]. Guardar por rota, em memória.
- Motivo: Voltar que fecha o app com o carrinho aberto é o erro que mais tira a sensação de app.
### N2. Foco e título a cada troca de rota
- Ordem: renderiza → `document.title` "Compras · Risca" → foco no `h1` (`tabindex="-1"`, `preventScroll`) → rolagem [S: focus-on-route-change]. Um `h1` por tela. Não anunciar também por `role="status"`: leria duas vezes [O].
- Ao voltar, o foco vai à linha de origem; se ela sumiu, ao `h1`. Na carga inicial, não mover o foco [O].
- Exceções: Começar minha lista → campo Anotar (com toque, dentro do próprio evento, para o teclado abrir). Filtrar ou ordenar → foco fica no controle.
- Contorno de foco visível sempre que vier de teclado; `scroll-padding` igual às barras fixas [S: focus-not-obscured]. "Pular para o conteúdo" no computador [S].
- **M5:** depois de aviso, foco em `#novo` se veio do teclado; em `#h-comprar` se foi toque.
### N3. Lista protegida das novidades
- Só um aviso por vez acima da lista. Prioridade: erro de gravação > compra de outro dia > sem internet > exemplo. Os menores esperam; exemplo tem a exceção abaixo [O].
- **Exemplo:** uma linha de até 40 px, neutra, no topo de todas as telas, rolando junto (não fixa): "Dados de exemplo" + "Sair do exemplo" (alvo de 44, com área de toque estendida). Se um aviso maior aparecer, reduz ao selo "Exemplo" ao lado do título; nunca some [O; identificação: F].
- **Instalar:** só em Compras, dentro do fluxo da página, depois do título; botões Instalar e Dispensar com texto. Nunca flutua, não rouba foco, não aparece junto com a faixa de exemplo [F/O].
- O topo da Lista ganha só o nome da lista e Compartilhar. Marca "Risca" fica na lateral do computador, em F7 e em Sobre [O].
### N4. Linha de Preços: conclusão em texto, minigráfico de apoio
- Celular, linha inteira é **um** link para T4, mínimo de 72 px, sem alvo dentro:
  1ª: **Arroz** à esquerda, **R$ 5,50/kg** à direita. 2ª: "Subiu R$ 0,50 (10%)" à esquerda, minigráfico de 64 x 24 à direita. 3ª, apoio: "Comprou 12 kg em 3 compras".
- "Subiu/Caiu/Igual" com palavra, valor e %; sinal e cor só reforçam [S: color-only]. Beterraba não entra: significa "já peguei" (DESIGN.md).
- Minigráfico: `aria-hidden="true"`, porque o texto já diz tudo; sem hover, toque próprio ou eixo. Só com **4 ou mais** preços confirmados, do mesmo mercado da última compra e na mesma medida [S: mínimo de 4; O: resto]. Menos que isso, espaço vazio reservado, para nada desalinhar.
- Traço >= 3:1 [S], último ponto cheio, escala própria por item. Como a altura não é comparável entre linhas, o texto manda; T4 tem a escala real [O]. Mostra o histórico comparável até o último preço, não o período: a variação também não depende dele [F].
- Nome acessível: "Arroz. Subiu R$ 0,50, 10%, no Mercado A. Último preço R$ 5,50 por quilo. 12 quilos em 3 compras."
- Outro mercado: "Sem comparação neste mercado", neutro, sem traço. Uma compra: "Primeira compra". Estimado: não entra.
- Ordem "Mais subiu" pela %, sem comparação por último; empate por nome. Cabeçalho diz a ordem usada [O].
### N5. Gasto por mês: colunas com o valor à vista
- Colunas, não linha [O; a skill prefere linha para tempo]: cada mês é uma soma fechada. Ordem cronológica, base em zero, uma cor neutra só, mês escolhido por contorno + peso do rótulo.
- Ordem na tela: total do período → frase ("Dezembro: R$ 212,40, R$ 31,00 a mais que novembro") → gráfico → compras agrupadas por mês, que são o equivalente completo em texto [S: resumo + tabela visível].
- **Cada mês é um `<button aria-pressed>`** com a coluna toda como alvo (>= 44 px de largura e altura total) [S]. Nome: "Novembro de 2026, R$ 181,40, 3 compras". Focar não muda nada; Enter, espaço ou toque escolhe.
- Escolher: atualiza a frase, em `role="status"`, e destaca o subtotal daquele mês, com link "Ver compras de novembro". **Não filtra, não mexe no total nem no período e não rola sozinho.** Tocar de novo desfaz. Evita um terceiro filtro escondido [O].
- Valor sempre visível sobre a coluna quando couber; no celular, arredondado ("R$ 181"), exato na frase [S: direct-labeling].
- Mês cortado pelo período ou em andamento: "parcial" no rótulo e contorno tracejado; **não** entra em "a mais/a menos que" [O]. Mês sem compra: coluna vazia, "R$ 0" e "sem compras".
- Só um mês com compra: sem gráfico, só total e subtotal. Mais de 6 meses no celular: mostra os 6 últimos e diz "últimos 6 meses"; o resto fica na lista. Computador: até 12 [O].
- Estimado ou sem preço: "inclui estimados" ou "falta preço em 1 item" na frase e no subtotal; a coluna não finge exatidão [F/O]. Sem animação obrigatória de entrada [S].
### N6. Período e mercado em uma linha
- Celular: dois botões lado a lado, 48 px, com o valor à vista: "3 meses" e "Todos os mercados". Usar `<select>` nativo com rótulo acessível: abre o seletor do aparelho, sem folha nova [O]. Nome longo corta com reticências no botão, inteiro no seletor. Em zoom de 200%, quebra em duas linhas; nunca rolagem lateral [S: chips quebram].
- Mesmo componente e estado nas duas abas [F]. Período primeiro. Diferente do padrão: contorno mais forte e "Limpar filtros" no fim da linha ou abaixo, só nesse caso.
- Ao mudar: resultado na hora e `role="status"` "5 compras, R$ 613,50". Sem botão Aplicar [O]. Filtros não ficam fixos ao rolar.
- **Preços:** buscar (com X para limpar, `type="search"`, rótulo) → filtros → ordem, como texto com seletor "Ordem: Mais subiu", mais discreto. Busca filtra ao digitar, mantém foco e anuncia a contagem após 500 ms de pausa [O]. Com 8 itens ou mais [F]. Conta todos os itens, não os filtrados: senão o campo some ao filtrar [O].
- Vazio diz o motivo e dá a saída [S]: Limpar filtros ou Ver tudo, que mantém a busca.
### N7. Apagar tudo e F6: conferir antes, desfazer depois
- **Apagar tudo:** último grupo, separado, cor de perigo e texto [S]. Abre confirmação: título "Apagar tudo deste aparelho?"; contagem real ("2 listas, 14 compras, 31 preços"); "Baixar backup antes"; botões "Manter meus dados" (foco inicial) e "Apagar tudo". Sem digitar palavra: há Desfazer [O].
- Desfazer fica visível até a próxima mudança ou Dispensar, não 5 s [F; O]. O texto diz esse limite. Se não houver espaço para guardar a cópia, avisar "sem desfazer" antes de confirmar [O].
- **F6, uma folha em dois passos:** (1) botão nativo Escolher arquivo + "Colar o conteúdo" recolhido; (2) conferência em duas colunas, "Hoje" e "Backup de 12/12/2026": listas, compras, última compra. É `<table>` com cabeçalhos; em 195 px, vira blocos.
- Botão diz o efeito: "Substituir meus dados". Sem dados próprios: "Restaurar", sem comparação. Se o backup for mais antigo que a última compra: "2 compras de hoje não estão neste backup" [O].
- Erro junto ao botão de arquivo, `role="alert"`, com motivo + "Seus dados não mudaram" + Escolher outro; não some sozinho [S].
### N8. F7, F5 e Ajustes
- **F7:** uma tela, sem carrossel; cheia no celular, diálogo de até 480 px nos demais. "Começar minha lista" é o principal, visível sem rolar em 360 x 640; "Ver com dados de exemplo" secundário; X com nome "Fechar" [S: pular]. As três frases em lista real; ícones decorativos com `aria-hidden`. Reaberta: só "Entendi", foco volta a "Como funciona".
- **F5:** primeiro "3 meses · Mercado A · 5 compras". Duas opções claras: "Baixar planilha (CSV)" e o texto com prévia de até 6 linhas, Enviar e Copiar. Retorno no próprio botão e por status; a folha não fecha [F]. Dizer "Download iniciado", nunca "Salvo" [O]. Zero compras: explica, sem gerar arquivo vazio.
- **Ajustes:** `h2` por grupo, linhas de 56 px sem cartões. Tema = 3 opções à vista (`radiogroup`), efeito na hora. Linha que abre folha tem seta e ação; linha só informativa não parece botão. Data do backup na segunda linha.
- Indisponível: o motivo em texto no lugar da ação, sem botão apagado [S: empty-nav-state]. No exemplo, um só aviso no grupo Seus dados, com Sair do exemplo, em vez de repetir em três linhas [O].
- Sair do exemplo com mudanças: "Suas mudanças no exemplo não vão para sua lista", Continuar no exemplo / Sair. Sem mudanças: sai direto [F].
### N9. Três layouts
| | Celular < 720 | Tablet 720 a 1199 | Computador >= 1200 |
|---|---|---|---|
| Abas | Embaixo; na Lista, abaixo do total e do campo | No topo, ícone + rótulo, mesma linha em toda rota | Lateral: marca, 4 destinos, Suas listas, tema no fim |
| Compras | Uma coluna: total, gráfico, meses | >= 960: índice e detalhe; menos: coluna de até 720 e T3 em tela própria | Índice (420 a 480, com gráfico) e T3 ao lado |
| Preços | Linha de 3 alturas (N4) | Colunas alinhadas: nome, variação, traço, preço, quantidade | Índice e T4 ao lado; linha compacta de N4 |
| Ajustes | Uma coluna | Uma coluna de até 640 | Até 640 de texto, sem painel vazio ao lado |
| F5, F6 | Folha de baixo | Painel direito modal, 400 | Compras: terceira coluna, no lugar do detalhe. Ajustes: painel direito |
- Com teclado aberto, as abas somem e o campo fica [O]. Com duas colunas, nenhum detalhe escolhido: "Escolha uma compra", sem abrir uma sozinho (mudaria endereço e Voltar) [O].
- Lateral a partir de 1200, não 1024 [S sugere 1024]: DESIGN.md já decidiu, e entre 1024 e 1199 a lista em duas colunas precisa da largura. Não misturar lateral e abas na mesma largura [S].
- Trocar de aba: sem deslizar; no máximo esmaecer até 120 ms. Movimento reduzido: imediato [O].
### N10. Rascunho de F2 (M7)
- Reabrir traz mercado, data e escolhas, com uma linha: "Continuando o fechamento de antes" [O]. Se a data guardada não for hoje, mostrar isso ao lado do campo, para não fechar com data velha sem querer.

## 2. Inegociável e preferência
**Inegociável:** Voltar fecha primeiro a folha e nunca perde valor digitado; título, `h1`, aba e endereço mudam juntos; foco nunca vai para `body`; Voltar restaura filtro, busca e rolagem; anotar e marcar com os mesmos toques da v1; exemplo sempre identificado; nada comunicado só por cor ou hover; gráfico com texto equivalente, meses com foco e alvo >= 44 px; contraste 4,5:1 em texto e 3:1 em traço; variação só dentro do mesmo mercado; mês parcial não comparado; apagar e substituir com contagem, confirmação específica e Desfazer; nenhum botão sem efeito.
**Preferência:** `select` nativo ou lista própria; medidas do minigráfico; limite de 6 meses; valor sobre a coluna; esmaecer; X além de "Começar"; ícones; larguras das colunas.

## 3. Riscos
- **Altura no celular:** campo + total + abas podem passar de 1/3 da tela em 360 x 640. Medir; se passar, reduzir espaços, não esconder total ou abas.
- **Voltar no navegador:** abrir direto em `#compras` e criar a base Lista por código pode ser ignorado pelo navegador se ainda não houve toque. Testar em Android e iPhone reais; gesto de voltar no iPhone também.
- **Página dentro de outra:** o Voltar, a cópia e o download podem falhar. Validar o protótipo no arquivo aberto direto.
- **Período curto:** "30 dias" pega dois meses parciais; sem o rótulo, o gráfico sugere queda que não existe.
- **Minigráfico:** escala própria exagera mudança pequena. Se confundir em teste, tirar e manter o texto.
- **Filtro compartilhado:** quem filtra em Compras pode estranhar Preços já filtrado; por isso o valor fica sempre à vista.
- **Conferir:** 360 x 640, 390, 768, 1024, 1200 e 1440 px; zoom de 200%; só teclado; leitor de tela em Preços e no gráfico; tema escuro; Voltar em sequência a partir de F2 → F1.
