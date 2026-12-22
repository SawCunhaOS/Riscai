<img src="docs/brand/logo.svg" alt="Riscaí" height="64">

# Riscaí

*Pegou? Riscaí.* Lista de compras de mercado: anote o que falta em casa, risque com um toque o que já pegou, feche a compra e veja quanto gastou e o que subiu de preço.

**Site:** https://sawcunhaos.github.io/riscai/

Sem cadastro e sem servidor: os dados ficam só no navegador da pessoa. Funciona no celular, no tablet e no computador, pode ser instalado como aplicativo e abre sem internet depois da primeira visita.

## O que faz

| Tela | Conteúdo |
|---|---|
| **Lista** | Várias listas. Anotar com o teclado (o item já vem com a quantidade e o último preço pago, marcado com "~" de estimado). Um toque risca o item em uva e, um segundo depois do último toque, ele desce para "No carrinho". Item por unidade ou por quilo, tamanho da embalagem, "Não encontrei", total do carrinho e Desfazer. **Fechar compra:** mercado (já vem o último), data, preços para conferir e o que continua na lista; o rascunho fica guardado. |
| **Avulsas** | Compra de um item sem lista (pão, gelo), com mercado opcional. Entra em Compras e em Preços. |
| **Compras** | Quanto gastou no período, em colunas por mês; filtros de período e mercado; compras agrupadas por mês; detalhe com correção de preço, mercado e data, e exclusão. Exportar planilha CSV ou resumo em texto. |
| **Preços** | Cada item com o último preço por quilo, litro ou unidade e a variação no mesmo mercado ("sem mercado" se compara com "sem mercado"); minigráfico com 4 preços ou mais; busca e ordem; histórico do item com gráfico. |
| **Ajustes** | Tema claro, escuro ou automático; instalar; exportar; backup e restauração (com os números dos dois lados antes de trocar); Como funciona; dados de exemplo separados dos seus; sobre e privacidade; Apagar tudo, com Desfazer. |

Três layouts da mesma árvore, só por CSS: celular (abas embaixo, folhas que sobem), tablet a partir de 720 px (abas no topo, lista e carrinho lado a lado; índice e detalhe lado a lado a partir de 960) e computador a partir de 1200 px (menu e listas na lateral, carrinho e formulários na terceira coluna).

No primeiro acesso, a abertura mostra o slogan como demonstração ("Anotou, pegou, riscou.") e oferece começar a lista ou ver com dados de exemplo.

## Compartilhar

- **Texto:** o nome da lista e os itens por comprar com a quantidade, pelo menu de envio do aparelho ou pelo WhatsApp.
- **Link:** a mesma lista comprimida no próprio endereço (`#/recebida?l=...`, com `lz-string`). O que vem depois do `#` não vai a servidor nenhum. Quem abre vê a lista recebida e escolhe **Salvar como lista minha** (cria uma lista nova; nome repetido ganha "(2)") ou **Agora não**. Link cortado ou danificado: o app explica e leva à lista.
- Preços e histórico nunca saem do aparelho. É uma cópia: o que cada um marca não aparece para o outro.

## Dados

- **Onde ficam:** IndexedDB do navegador (banco `RiscaiDB`, chaves `proprio` e `exemplo`, o JSON como texto). Sem IndexedDB, `localStorage` (`riscai:proprio`). Se o navegador recusar os dois, o app avisa e funciona só até fechar.
- **Proteção:** depois do primeiro dado salvo, o app pede ao navegador para não apagar os dados na limpeza automática (ele pode recusar).
- **Várias abas:** uma mudança feita numa aba aparece nas outras (`BroadcastChannel`); o Desfazer de uma aba não apaga o que outra fez.
- **Dados que não abrem:** nada é apagado nem substituído; dá para baixar o conteúdo como estava e decidir.
- **Exemplo separado:** "Ver com dados de exemplo" usa outra cópia; suas listas não mudam.
- **Rascunhos, tema e preferências** do aparelho ficam no `localStorage` com prefixo `riscai:`.
- **Backup:** arquivo JSON (`formato: "lista-compras-backup"`, versão 1), o mesmo do protótipo: um backup feito no protótipo restaura no app. Ao restaurar, tudo é conferido campo a campo antes de substituir.
- **Exportar:** CSV em UTF-8 com BOM, `;` e vírgula decimal, uma linha por item; células que começam com `=`, `+`, `-` ou `@` viram texto.

## Privacidade

Não há cadastro, conta nem servidor. As listas, compras e preços ficam neste aparelho, e só saem quando a pessoa exporta, compartilha ou baixa um backup. Quem limpar os dados do navegador apaga tudo. O backup não tem senha: quem tiver o arquivo lê as compras.

## Como foi validado

- **Testes automatizados (Vitest):** totais, estimados, quilo, embalagem e 1.000 ml, variação no mesmo mercado, em outro e sem mercado, fechar a compra, avulsas, colunas por mês, minigráfico e gráfico, CSV, backup (inclusive um backup gerado pelo protótipo), link de compartilhar, datas antes de 2000 e limites de preço, quantidade e peso.
- **Tipos e lint:** TypeScript estrito e ESLint com checagem de tipos e `@typescript-eslint/no-deprecated: error`.
- **Interface:** os critérios do protótipo, adaptados, rodados no Chrome com Playwright, e capturas lado a lado com o protótipo em 390, 820 e 1440 px, claro e escuro.

## Como rodar

```bash
nvm use         # Node 22 ou mais novo (.nvmrc)
npm ci
npm run dev     # servidor local
npm test        # testes
npm run lint    # ESLint com checagem de tipos
npm run build   # tsc e build em dist/
```

React 19, TypeScript e Vite; site estático com rotas por hash (`react-router`).

## Como publicar

GitHub Pages pelo GitHub Actions, no mesmo modelo do CuidadoTodoDia:

- `develop` é a próxima versão cheia; cada versão sai de uma branch `release/X.Y.Z`.
- Publicar = subir a versão no `package.json` da release (por PR). O workflow `deploy.yml` roda lint, testes e build, publica, cria a tag `vX.Y.Z` e o Release, e apaga a branch `release/`. Para republicar (rollback), Run workflow na tag.
- Todo merge numa `release/` vai sozinho para a `develop` (`sync-develop.yml`).
- Uma vez: Settings > Pages > Source = **GitHub Actions**; para o fluxo completo, a chave de deploy no secret `RELEASE_DEPLOY_KEY` e o ruleset que só deixa essa chave apagar `release/**`.

A versão mostrada em Ajustes vem do `package.json`.

## Licença

Apache-2.0. A fonte Instrument Sans vai junto, sob a SIL Open Font License 1.1 (`src/shared/styles/fonts/OFL.txt`).
