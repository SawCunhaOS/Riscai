# DECISÕES FINAIS DO DONO (21/12/2026, vencem o resto)
- Nome: **Riscaí**. Slogan: **"Pegou? Riscaí."** "Anotou, pegou, riscou." fica só como demonstração na abertura.
- Cor de "já peguei": **uva** #7A32A5 no claro, #D49DFC no escuro (estudo-de-cores.md). Onde se lê beterraba, vale uva. Sem opção de cor em Ajustes.
- Ajustes de cor da 1.2.1 (daltonismo e seleção): no escuro, carrinho #3C2350, "Subiu" #FED080 e "Caiu" #89DBE0; opção escolhida com contorno `--cont`; linha aberta com barra de 4 px `--txt`. No claro, "Subiu" #874600 fica: as trocas testadas pioravam ou ficavam quase pretas. Estes valores vencem os de direction.md e direction2.md.
- Cinco abas: Lista, **Avulsas**, Compras, Preços, Ajustes. Avulsa = compra de um item sem lista, com mercado opcional.
- Compras sem mercado são comparadas entre si.
- v1.1.0 (22/12/2026, vence ux2.md): os avisos somem sozinhos (10 s com Desfazer, 5 s sem), menos Apagar tudo e Restaurar; "1 un" não aparece na linha e "Pôr preço" vira "Preço" em A comprar; "2 leite" e vírgulas são lidos ao anotar, com Desfazer.
- Pendente: pesquisar "Riscaí" no INPI, classes 9 e 42.

# DESIGN 2: Risca, app de lista de compras (fonte única da rodada 2)

Entregável: `/home/claude/lista-compras/index.html`, gerado de `.ui-squad/src/` por `montar.mjs`. Um HTML, CSS e JS puros, sem recurso externo. pt-BR.
Ordem de leitura e força: este arquivo > flow2.md > direction2.md (visual) = ux2.md (uso) = engineering2.md (código) > documentos da v1 (`v1/`, flow.md, direction.md, ux.md, engineering.md).

## Resumo
App completo como o CuidadoTodoDia em estrutura (abertura, 4 abas, histórico, preços, exportar, backup, instalar, tema, privacidade), com visual próprio "O risco". Quatro abas: Lista, Compras, Preços, Ajustes. Anotar e marcar gastam os mesmos toques da v1.

## Conflitos resolvidos
| Tema | Decisão | Descartado e motivo |
|---|---|---|
| Menu | 4 destinos | "só dois destinos" da v1: página de relatório longa demais |
| Cor em Compras | Painel e colunas beterraba (compra = carrinho que foi para casa) | Colunas neutras (UX): perde identidade |
| Colunas por mês | Cada mês é botão (UX N5), com frase e subtotal destacado; mês mais recente destacado ao abrir | Coluna que rola a página (Direção) |
| Meses no celular | Até 6; tablet e computador até 12, com o aviso em texto | 12 no celular: ilegível |
| Minigráfico em Preços | 4 ou mais preços confirmados, mesmo mercado e medida; escala de pelo menos 20% do preço médio | 3 (Direção) |
| Linha de Preços | Desenho da Direção (nome e quantidade, minigráfico, preço e "Subiu 10%"); nome acessível completo da UX | 3 alturas (UX): poucas por tela |
| Detalhe em tela larga | Sem escolha, mostra a compra mais recente (Compras) e o primeiro item da lista (Preços), sem mudar endereço nem histórico | "Escolha uma compra": metade da tela vazia |
| Marca no celular | Ícone 28 no cabeçalho das 4 abas, na cor do texto | Sem marca (UX): perde a cara de app |
| Faixa de exemplo | Uma linha de 40 no topo, rola com o conteúdo | Fixa |
| Abas | 60 de altura mais área segura, rótulo 13 | 56 |
| Barra lateral | A partir de 1200 | 1024 |
| Dispensar instalar | X com rótulo acessível "Dispensar" | |
| Exemplo da v1 já salvo | Abre em modo exemplo com a faixa (engineering2 §3) | |

## Protótipo x app publicado (dizer na tela, sem fingir)
- Instalar: "Funciona quando o app for publicado", em Ajustes; a faixa em Compras aparece uma vez, com botão que leva a essa explicação em Ajustes.
- Sem internet: uma linha em Ajustes: "Já aberto, funciona sem internet. Abrir sem internet vem com o app publicado."
- Link compartilhado: de exemplo, como na v1. WhatsApp e texto funcionam.
- Download dentro de moldura: mostra o conteúdo para copiar.

## Dados de exemplo
Os da v1 (Manteiga a 6,90), com mais meses se faltar para as colunas parecerem uso real (6 meses, 2 mercados, 10 ou mais itens para a busca aparecer). Manter os casos de borda dos critérios.

## Aceite
Critérios 1 a 28 (flow.md) e 29 a 54 (flow2.md); inegociáveis de ux2.md e direction2.md; testes da v1 adaptados conforme engineering2 §8.
