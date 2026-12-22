<img src="docs/brand/logo.svg" alt="Riscaí" height="64">

# Riscaí

*Pegou? Riscaí.* Lista de compras de mercado: anote o que falta em casa, risque com um toque o que já pegou, feche a compra e veja quanto gastou e o que subiu de preço.

**Site:** https://riscai.sawcunhaos.com.br/

Sem conta e sem senha: tudo fica só no aparelho da pessoa, no navegador, e nada vai para servidor. Funciona no celular, no tablet e no computador, pode ser instalado como aplicativo e abre sem internet depois da primeira visita.

<p>
  <img src="docs/telas/celular-boas-vindas-1.png" alt="Boas-vindas: Anotou, pegou, riscou." width="200">
  <img src="docs/telas/celular-lista.png" alt="Lista com três itens riscados no carrinho" width="200">
  <img src="docs/telas/celular-compras.png" alt="Compras: gasto por mês em colunas" width="200">
  <img src="docs/telas/celular-precos.png" alt="Preços: o que subiu, com minigráfico" width="200">
</p>

## O que faz

| Tela | Conteúdo |
|---|---|
| **Boas-vindas** | Só na primeira abertura, em 3 passos na mesma tela, com indicador de passo e Voltar. 1: o que é, com a demonstração "Anotou, pegou, riscou.". 2: como usar, em quatro linhas. 3: cadastro. Só o nome é obrigatório; o nome da primeira lista já vem como "Compra do mês" e o mercado de costume é opcional. Ao terminar, a Lista abre pronta para anotar, com "Oi, Ana. Sua lista está pronta.". Em Ajustes, "Como funciona" mostra os passos 1 e 2. |
| **Lista** | Várias listas. Anotar com o teclado, com quantidade ("2 leite") ou vários de uma vez ("café, açúcar"), com sugestões do que você já usou e "Repor o que você já comprou". O item já vem com a quantidade e o último preço pago, marcado com "~" de estimado. Um toque risca o item em uva e, um segundo depois do último toque, ele desce para "No carrinho". "Não encontrados", total do carrinho e Desfazer. |
| **Item** | Quantidade por unidade ou por quilo, tamanho da embalagem (para comparar por quilo, litro ou unidade), preço e total do item, "Não encontrei" e "Tirar da lista". |
| **Fechar compra** | Mercado (vem o último da lista ou, na primeira vez, o mercado de costume do cadastro), data, preços estimados para conferir e o que faltou e continua na lista. O rascunho fica guardado. |
| **Compartilhar e lista recebida** | Texto ("Lista de Ana: Compra do mês" e os itens por comprar) pelo menu de envio do aparelho ou pelo WhatsApp, e um link com a lista dentro do endereço. Quem abre vê "Enviada por Ana" e a lista, e escolhe **Salvar como lista minha** (nome repetido ganha "(2)") ou **Agora não**. Preços e mercado nunca vão. |
| **Receitas** | Nome, porções, ingredientes um por vez (quantidade em número, vírgula ou fração, e medida) e modo de preparo opcional. Na receita, ajuste as porções, desmarque o que já tem em casa e ponha o resto numa lista existente ou numa nova com o nome da receita. O item medido entra com 1 un e o aviso "receita pede 500 g"; o contado entra com a quantidade; o que se compra por quilo entra com o peso. O que já está na lista só ganha o aviso. Compartilhar por texto ou link ("Receita recebida" > **Salvar nas minhas receitas**). |
| **Em casa** | Dentro de Receitas, sem contar estoque: **Sempre tenho** (já aparece desmarcado nas receitas), **Comprado há pouco** (últimos 60 dias, vindo das compras) e **Acabou**, que manda o item para a lista atual e sai quando ele é comprado de novo. |
| **Avulsas** | Compra de um item sem lista (pão, gelo), com preço e mercado opcionais. Entra em Compras e em Preços. |
| **Compras** | Quanto gastou no período, em colunas por mês; filtros de período e mercado; compras agrupadas por mês; detalhe com correção de preço, mercado e data, e exclusão. Exportar planilha CSV ou resumo em texto. |
| **Preços e histórico do item** | Cada item com o último preço por quilo, litro ou unidade e quanto subiu ou caiu no mesmo mercado (compra sem mercado se compara com compra sem mercado); minigráfico com 4 preços ou mais; busca e ordem. O histórico do item mostra o gráfico de preço, quanto você compra e cada compra. |
| **Ajustes** | Você (nome e mercado de costume); tema claro, escuro ou automático; instalar; exportar; backup e restauração (com os números dos dois lados antes de trocar); Como funciona; sobre (desenvolvedor, código no GitHub, relatar erro e as novidades de cada versão) e privacidade; Apagar tudo, com Desfazer. |

Três layouts, só por CSS: celular (abas embaixo, formulários que sobem de baixo), tablet a partir de 720 px (abas no topo, lista e carrinho lado a lado; índice e detalhe lado a lado a partir de 960 px) e computador a partir de 1200 px (menu e listas na lateral, carrinho e formulários na terceira coluna). Funciona com teclado, leitor de tela e zoom de 200%, com contraste AA nos modos claro e escuro.

## Telas

Capturas do app publicado, com dados de exemplo.

**Celular (390 × 844): boas-vindas e cadastro**

<p>
  <img src="docs/telas/celular-boas-vindas-1.png" alt="Passo 1: o que é" width="240">
  <img src="docs/telas/celular-boas-vindas-2.png" alt="Passo 2: como usar" width="240">
  <img src="docs/telas/celular-boas-vindas-3.png" alt="Passo 3: cadastro com nome, primeira lista e mercado" width="240">
</p>

**Celular: no dia a dia**

<p>
  <img src="docs/telas/celular-lista.png" alt="Lista com carrinho" width="240">
  <img src="docs/telas/celular-fechar-compra.png" alt="Fechar compra" width="240">
  <img src="docs/telas/celular-avulsas.png" alt="Avulsas" width="240">
</p>
<p>
  <img src="docs/telas/celular-receita.png" alt="Receita: porções e ingredientes, com o que já tem em casa desmarcado" width="240">
  <img src="docs/telas/celular-receita-nova.png" alt="Nova receita: um ingrediente por vez" width="240">
  <img src="docs/telas/celular-em-casa.png" alt="Em casa: sempre tenho e comprado há pouco" width="240">
</p>
<p>
  <img src="docs/telas/celular-compras.png" alt="Compras" width="240">
  <img src="docs/telas/celular-precos.png" alt="Preços" width="240">
  <img src="docs/telas/celular-item.png" alt="Histórico do item" width="240">
</p>
<p>
  <img src="docs/telas/celular-ajustes.png" alt="Ajustes com o grupo Você" width="240">
  <img src="docs/telas/celular-lista-escuro.png" alt="Lista no modo escuro" width="240">
</p>

**Tablet (820 × 1180)**

<p>
  <img src="docs/telas/tablet-lista.png" alt="Tablet: lista e carrinho lado a lado" width="360">
  <img src="docs/telas/tablet-compras.png" alt="Tablet: Compras" width="360">
</p>

**Computador (1440 × 900)**

<img src="docs/telas/computador-lista.png" alt="Computador: listas na lateral, lista e carrinho" width="720">

<img src="docs/telas/computador-receitas.png" alt="Computador: Receitas com a receita ao lado" width="720">

<img src="docs/telas/computador-precos.png" alt="Computador: Preços com o histórico do item ao lado" width="720">

## Dados e privacidade

- **Onde ficam:** no navegador do aparelho, no IndexedDB (banco `RiscaiDB`, chaves `proprio` e `exemplo`, o JSON como texto). Sem IndexedDB, no `localStorage` (`riscai:proprio`). Se o navegador recusar os dois, o app avisa e funciona só até fechar. Rascunhos, tema e preferências ficam no `localStorage` com prefixo `riscai:`.
- **Cadastro:** nome (obrigatório), nome da primeira lista e mercado de costume, guardados junto com as listas. Não há conta, senha, e-mail nem servidor. Dá para mudar em Ajustes > Você; Apagar tudo apaga também o nome.
- **Proteção:** depois do primeiro dado salvo, o app pede ao navegador para não apagar os dados na limpeza automática (ele pode recusar). Uma mudança feita numa aba aparece nas outras. Dados que não abrem nunca são apagados nem substituídos: dá para baixá-los como estavam.
- **Backup:** arquivo JSON (`formato: "lista-compras-backup"`, versão 1), o mesmo do protótipo: um backup feito no protótipo restaura no app. O nome do cadastro vai junto e é opcional na leitura. Ao restaurar, tudo é conferido campo a campo antes de substituir. O backup não tem senha: quem tiver o arquivo lê as compras.
- **Link de compartilhar:** leva só o nome de quem enviou, o nome da lista e os itens por comprar com a quantidade, comprimidos no próprio endereço, depois do `#`, que não vai a servidor nenhum. O link de uma receita leva o nome de quem enviou e a receita. Preços, mercados e histórico nunca saem do aparelho. É uma cópia: o que cada um marca não aparece para o outro.
- **Exportar:** CSV em UTF-8 com BOM, `;` e vírgula decimal, uma linha por item; células que começam com `=`, `+`, `-` ou `@` viram texto.
- **LGPD:** os dados pessoais ficam só com a pessoa, no aparelho dela; nada é coletado, enviado ou compartilhado sem que ela mesma exporte, compartilhe ou baixe um backup.

## Instalar e usar sem internet

- **Android e computador (Chrome, Edge):** Ajustes > Instalar o Riscaí, ou a faixa que aparece uma vez em Compras.
- **iPhone (Safari):** Compartilhar > Adicionar à Tela de Início. Ajustes mostra os passos.
- **Sem internet:** depois da primeira visita, o app abre e funciona sem internet (service worker com o app em cache). As listas e compras já estão no aparelho.

## Como rodar

```bash
nvm use         # Node 22 ou mais novo (.nvmrc)
npm ci
npm run dev     # servidor local (Vite)
npm test        # testes (Vitest)
npm run lint    # ESLint com checagem de tipos
npm run build   # tsc e build em dist/
```

## Como publicar

GitHub Pages pelo GitHub Actions, no mesmo modelo do CuidadoTodoDia:

- `develop` é a próxima versão; cada versão sai de uma branch `release/X.Y.Z`.
- Publicar = subir a versão no `package.json` da release (por PR). O workflow `deploy.yml` roda lint, testes e build, publica, cria a tag `vX.Y.Z` e o Release, e apaga a branch `release/`. Para republicar (rollback), Run workflow na tag.
- Todo merge numa `release/` vai sozinho para a `develop` (`sync-develop.yml`).
- Uma vez, no GitHub: Settings > Pages > Source = **GitHub Actions**; para o fluxo completo, a chave de deploy no secret `RELEASE_DEPLOY_KEY` e o ruleset que só deixa essa chave apagar `release/**`.

A versão mostrada em Ajustes vem do `package.json`. Toda versão nova precisa do seu trecho no [`CHANGELOG.md`](CHANGELOG.md): o app mostra em Ajustes > Novidades (e avisa na Lista, uma vez, quem já usava), e a publicação usa o mesmo trecho nas notas do [Release](https://github.com/SawCunhaOS/Riscai/releases). Um teste confere que a versão está escrita lá.

## Tecnologia

- React 19, TypeScript estrito e Vite; site estático com rotas por hash (`react-router`), publicado no GitHub Pages.
- Dados em IndexedDB, com `localStorage` de reserva; sincronização entre abas por `BroadcastChannel`.
- Gráficos em SVG próprio, sem biblioteca. Link de compartilhar com `lz-string`.
- PWA: manifesto, ícones e service worker próprios.
- Testes com Vitest (novidades por versão, perfil e cadastro, totais, estimados, quilo, embalagem, variação de preço, fechar a compra, avulsas, colunas, gráficos, CSV, backup, link de compartilhar, datas e limites), ESLint com checagem de tipos e sem APIs depreciadas, e a interface conferida no Chrome com Playwright em 390, 820 e 1440 px, claro e escuro.

## Quem faz

Desenvolvedor principal: **Samuel Gonçalves Cunha**, no [SawCunha Open System](https://github.com/SawCunhaOS). Erros e ideias: [Issues](https://github.com/SawCunhaOS/Riscai/issues).

## Licença

[Apache-2.0](LICENSE). A fonte Instrument Sans vai junto, sob a SIL Open Font License 1.1 (`src/shared/styles/fonts/OFL.txt`).
