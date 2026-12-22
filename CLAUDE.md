# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos

- `npm run dev`: servidor local (Vite).
- `npm run build`: `tsc --noEmit` e build em `dist/`.
- `npm test`: Vitest (perfil e cadastro, totais, estimados, quilo, embalagem, variação, fechar, avulsas, colunas, gráficos, CSV, backup do protótipo, link, datas e limites). Os testes rodam no fuso de Brasília (`vite.config.ts`).
- `npm run lint`: ESLint com type-check e `@typescript-eslint/no-deprecated: error`. Não use APIs depreciadas (nada de `document.execCommand`).
- Validação visual: capturas em 390x844, 820x1180 e 1440x900, claro e escuro, lado a lado com `docs/prototipo/riscai.html` (as mesmas telas: abertura, lista, item, carrinho, fechar, compartilhar, avulsas, compras, compra, preços, item, ajustes). Os passos 2 e 3 da abertura (como usar, cadastro) e Ajustes > Você não existem no protótipo: confira contra `docs/plano-v1.md`.
- Capturas do README: `docs/telas/` (ver "Telas" no README).

Respostas em português (pt-BR).

## Fonte da verdade

`docs/plano-v1.md` (escopo da v1.0.0) e o protótipo validado `docs/prototipo/riscai.html` (comportamento, textos e visual; critérios em `docs/prototipo/testes/`). Em `docs/design/DESIGN.md`, as "Decisões finais do dono" no topo vencem o resto. Não redesenhe: o CSS de `src/shared/styles/app.css` é o do protótipo; o que é só do app vai em `extras.css` (a abertura em passos, Ajustes > Você).

## Arquitetura

- **React 19 + TypeScript + Vite**, estático, publicado no GitHub Pages por GitHub Actions (`.github/workflows/deploy.yml`, push em `release/**`, só quando a versão do `package.json` ainda não tem tag; depois cria a tag `vX.Y.Z` e o Release; `sync-develop.yml` leva cada merge de `release/` para a `develop` com a chave `RELEASE_DEPLOY_KEY`). `base: './'`. A versão em Ajustes vem do `package.json` (`__APP_VERSION__`). Toda versão nova precisa do seu trecho no `CHANGELOG.md`: Ajustes > Novidades, o aviso de atualização na Lista (`shared/lib/changelog.ts`, `features/settings/Novidades.tsx`) e as notas da release leem dali; um teste confere que a versão do `package.json` está escrita lá.
- **Pastas:** `src/app` (estado, rotas, folhas, layout), `src/pages` (o índice de cada aba e o detalhe), `src/features/<funcionalidade>` (componentes, ações e `lib/` próprios), `src/shared` (`lib` com as regras puras, `ui`, `styles`). Alias `@/` aponta para `src/`.
- **Estado (`app/store.ts`):** um módulo `S` lido por todos os componentes com `useApp()` (`useSyncExternalStore` sobre um contador). Toda mudança de dados passa por `aplicar(mudar)`: clona, muda, **grava e só então mostra**, uma de cada vez (fila); se gravar falhar, a tela fica com o que está salvo e o aviso "Não deu para salvar" oferece tentar de novo. `comDesfazer` põe o Desfazer no aviso; `trocarTudo` (restaurar, Apagar tudo) troca o conjunto inteiro e o Desfazer devolve o texto salvo exatamente como era. As mudanças em si são funções puras em `features/lista/lib/acoes.ts` (anotar, marcar, fechar compra, avulsa, salvar lista recebida).
- **Dados (`shared/lib/storage.ts`):** IndexedDB `RiscaiDB`, store `kv`, chaves `proprio` e `exemplo`, guardando o JSON como texto (dados ilegíveis nunca são substituídos sozinhos; dá para baixá-los como estão). Fallback em `localStorage` (`riscai:proprio`, `riscai:exemplo`); sem os dois, memória e aviso. Rascunhos, preferências e tema no `localStorage` com prefixo `riscai:`. `navigator.storage.persist()` depois do primeiro dado salvo. Outras abas recebem cada gravação por `BroadcastChannel('riscai')`.
- **Modelo (`shared/lib/model.ts`):** o mesmo do protótipo (`Dados`, listas, itens, compras com cópia dos itens, produtos e mercados por chave sem acento), mais `perfil?: { nome, mercadoId? }` só do app. Dinheiro sempre em centavos inteiros, peso em gramas inteiras. Estimado = preço não confirmado (ou peso, no quilo); a variação usa só preços confirmados, no mesmo mercado (sem mercado compara com sem mercado), por quilo, litro ou unidade (`shared/lib/calc.ts`).
- **Rotas (`app/rota.ts`):** a tela é uma pilha (`['lista', 'precos', 'item-p3', 'compra-c6', 'f:f1']`). O endereço mostra as telas (`#/precos/item-p3/compra-c6`, `createHashRouter` com uma rota `*`); folhas são entradas do histórico com o mesmo endereço, então o Voltar do aparelho fecha a folha primeiro (perguntando se há valor não salvo). Trocar de aba volta primeiro ao que as pilhas têm em comum: Voltar de qualquer aba leva à Lista, e da Lista sai do app. Endereço aberto direto reconstrói o caminho (`#/compras/compra-c6` → Lista, Compras, compra). Compra ou item que não existe sai da pilha com aviso.
- **Folhas (`app/navegacao.ts`, `app/folhas.ts`, `app/FolhaHost.tsx`):** um `<dialog id="folha">`; uma por vez (o item pode abrir por cima de "Fechar compra" e volta a ela). No computador (1200 px+), item, fechar, compartilhar e exportar ficam na terceira coluna (`show()`, não modal, com `inert` no que fica por baixo); o resto é modal. Foco vai ao título ao abrir e volta ao controle de origem ao fechar.
- **Lista (`features/lista`):** marcar é um toque; a linha espera 1 s no lugar (`S.assentando`) para uma sequência de toques não pular debaixo do dedo, depois desce com animação (FLIP, nada com movimento reduzido).
- **Anotar (`features/lista/lib/anotacao.ts`):** número de 1 a 99 na frente é quantidade, vírgula separa itens (menos entre dígitos); medida na frente ("2 kg de tomate") fica como está. O que foi entendido aparece no aviso; depois do Desfazer, o mesmo texto é anotado como foi escrito. Sem lookbehind em regex (Safari antigo).
- **Avisos (`useSumir` em `app/Layout.tsx`):** somem em 10 s com ação e 5 s sem; esperam com foco, com o ponteiro em cima ou com o app escondido. `fica` só em `trocarTudo` (Apagar tudo e Restaurar).
- **Sem preço nenhum:** use `textoTotal`/`tudoSemPreco` (`shared/lib/calc.ts`), nunca "R$ 0,00".
- **Compartilhar (`features/compartilhar/lib/link.ts`):** texto ("Lista de <nome>: <lista>" com perfil) e link `#/recebida?l=<lz-string>` só com nome de quem envia (`p`, opcional), nome da lista e itens por comprar (nome, unidade ou quilo, quantidade, embalagem). Nunca preço, mercado nem histórico. A tela `pages/RecebidaPage.tsx` mostra a lista ("Enviada por <nome>") e salva como lista nova (nome repetido ganha "(2)").
- **Backup (`features/exports/lib/backup.ts`):** formato `lista-compras-backup` versão 1, o mesmo do protótipo (teste com `fixtures/backup-prototipo.json`, gerado pelo protótipo). Entrada não confiável: tudo conferido campo a campo (ids que existem, números nos limites, compra aberta só com carrinho, perfil opcional com nome de 1 a 40 e mercado que existe).
- **Abertura e perfil (`features/welcome`):** `AberturaFolha.tsx` é a F7 em passos (1 o que é, 2 como usar, 3 cadastro, só na primeira abertura); cada passo depois do 1 é uma entrada do histórico (`f:p2`, `f:p3`, `irPasso` em `navegacao.ts`), então o Voltar do aparelho volta um passo; no passo 1 da primeira abertura o Voltar e o Esc não fecham. `S.primeira` (em `carregar`): modo próprio, sem perfil, sem dados e (nada salvo ou abertura nunca vista). Regras puras em `lib/perfil.ts` (`erroNome`, `cadastrar`, `mudarPerfil`, `nomeCurto`, `mercadoHabitual`). O mercado habitual preenche Fechar compra (quando a lista não tem último) e a primeira avulsa. Também aqui: Ajustes > Você (folha `voce`) e a faixa "Como você quer ser chamado?" (uma vez, `prefs.faixaNome`) para quem tem dados e nenhum nome.
- **Instalar e offline:** `public/manifest.webmanifest`, ícones gerados de `docs/brand/icone.svg` (192, 512, maskable, apple-touch), `public/sw.js` (páginas: rede primeiro; arquivos com hash: cache primeiro; o install já guarda o app). Faixa "Instalar" em Compras uma vez; em Ajustes, o pedido do navegador ou os passos do iPhone (`features/install/install.ts`).
- **Tema:** automático, claro ou escuro; aplicado antes da primeira pintura (script em `index.html`) e em `features/settings/tema.ts`. Uva `#7A32A5` no claro, `#D49DFC` no escuro; subiu, caiu e erro sempre com palavra, nunca só cor.
- **Gráficos:** SVG próprio (colunas por mês em `pages/ComprasPage.tsx`, minigráfico e gráfico do item em `features/precos/lib/precos.ts` e `pages/Detalhe.tsx`). Sem biblioteca de gráficos.

## Convenções

- Textos da interface em pt-BR, iguais aos do protótipo; comentários no código em inglês, curtos.
- Datas sempre locais (`isoLocal`), nunca `toISOString()` para dia. Formatos com `Intl` pt-BR (`shared/lib/format.ts`).
- Regra nova de dinheiro, quantidade ou variação: função pura em `shared/lib` ou `features/*/lib`, com teste.
- Sem `matchMedia` para montar ou desmontar telas além do que o protótipo já faz (faixa de exemplo, colunas por largura, folha em painel no computador).
