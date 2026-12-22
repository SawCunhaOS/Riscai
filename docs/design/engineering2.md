# Engenharia 2: da v1 para o app completo
Complementa engineering.md (cálculo, F1, linhas e folhas continuam). Código da v1: `.ui-squad/src/` e `.ui-squad/tests/` (não na raiz). O código pronto está em `engineering2.js` (blocos A a E) e na seção 2; entra em `app.js` como está. **[F]** flow2.md · **[O]** opinião · resultado dos testes na seção 9.
## 1. Plano de migração, em ordem segura
Rodar `criterios.mjs` ao fim de cada passo; só avançar com tudo verde.
| # | Passo | Mudança por função |
|---|---|---|
| 1 | Rede de testes | `nova()` entra no exemplo (seção 8). `p.dados()` lê a chave ativa. Ainda sem mudar tela |
| 2 | Gravação | `carregar`, `aplicar`, `comDesfazer`, ouvinte `storage` → seção 3. `limparExemplo` vira `sairDoExemplo`. `demo.cenario` grava no conjunto de exemplo |
| 3 | Rotas | `irPara`, `irDetalhe`, `voltarDetalhe`, `abrir`, `fechar`, `sair`, `tentarFechar` passam a alterar `rota.pilha` → seção 2. `ui.tela` e `ui.det` viram **derivados** da pilha, nunca escritos fora de `mostrarPilha` |
| 4 | Dividir Relatório | `renderRelatorio` → `renderCompras` + `renderPrecos`, sobre um `filtrar()` comum (período + mercado). `linhaRel`, `renderDetalhe`, `detCompra`, `detProduto`, `variacao`, `dadosGrafico`, `desenharGrafico` ficam; muda só quem chama. `.so-relatorio` no CSS → `[data-tela=compras]`, `[data-tela=precos]` |
| 5 | Pendências | M7, M5, M8 (seção 7) |
| 6 | Ajustes, tema, F5, F6, F7 | Só acréscimo: `montarF5/6/7` no mapa de `abrir`, `renderAjustes` |
| 7 | Identidade e gráficos | Ícone, abertura, série mensal. Por último, porque não altera dado nem navegação |

- **Reaproveitar sem tocar:** funções puras de cálculo, `h`, `refazer`, `renderLista`, `assentar`, `adicionar`, F1, F4, `seletorMercado`, `campoData`, `copiar`.
- **Não reescrever em arquivo novo:** `aplicar` e as folhas guardam correções B1, B2 e M1 a M9 que se perderiam.
- Nenhum elemento pode ter `id` igual a uma rota (`lista`, `compras`, `precos`, `ajustes`): o navegador rolaria até ele. Evitar o nome do app em chaves e formatos, pois é provisório.
## 2. Rotas e pilha de Voltar
Uma pilha em memória diz onde a pessoa está; o histórico do navegador só a acompanha. A tela muda na hora e o ajuste do histórico é agrupado no fim da tarefa. Assim, `fechar(() => irDetalhe(...))` vira uma troca só, sem passo fantasma, e o código síncrono da v1 continua.
- `['lista']` · `['lista','precos','item-p1','compra-c6']` · `['lista','f:f2','f:f1']`. Aba ativa = `pilha[1]` se for aba; senão Compras para `compra-`, Preços para `item-`.
- Aba: `navegar(tela === 'lista' ? ['lista'] : ['lista', tela])`. Detalhe: `[...semFolhas(pilha), 'item-' + id]`; em tela larga, escolher outra linha do índice troca o detalhe: `['lista', aba, nova]`. Fechou compra: `['lista', 'compra-' + id]`. Seta: `pilha.slice(0, -1)`.
- `abrir(f)`: acrescenta `'f:' + tipo` (F2 → F1 mantém `f:f2` embaixo). `fechar`: tira todas as folhas. `sair` de F1 para F2: tira só `f:f1`.
```js
const ABAS = ['lista', 'compras', 'precos', 'ajustes'];
const rota = { pilha: ['lista'], real: [], eco: null, ocupado: false, agendado: false };
const semFolhas = p => p.filter(x => !x.startsWith('f:'));
const endereco = p => '#' + semFolhas(p).at(-1);
const mesma = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
function pilhaDoEndereco(hash) {
  const r = hash.replace(/^#/, ''), m = /^(compra|item)-[A-Za-z0-9-]+$/.exec(r);
  return m ? ['lista', m[1] === 'compra' ? 'compras' : 'precos', r] : ABAS.includes(r) && r !== 'lista' ? ['lista', r] : ['lista'];
}
function escrever(empilha, p) {
  const st = { app: 'lc', p }, url = endereco(p); rota.real = p;
  try {
    if (empilha) { if (location.hash !== url) location.hash = url; else history.pushState(st, ''); history.replaceState(st, ''); }
    else { try { history.replaceState(st, '', url); } catch { history.replaceState(st, ''); }   /* srcdoc recusa o endereço, mas aceita o estado */
      dispatchEvent(new HashChangeEvent('hashchange')); }                                        /* replaceState não avisa quem espelha o hash */
  } catch {}                                                                                     /* sem histórico: segue só em memória */
}
const recuar = n => new Promise(ok => { const fim = () => { clearTimeout(t); rota.eco = null; ok(); }, t = setTimeout(fim, 500); rota.eco = fim; history.go(-n); });
async function sincronizar() {
  rota.agendado = false; if (rota.ocupado) return; rota.ocupado = true;
  if (!rota.pronta) { if (document.readyState !== 'complete') await new Promise(ok => addEventListener('load', ok, { once: true })); await new Promise(ok => setTimeout(ok)); rota.pronta = true; }   /* antes do load, location.hash substitui em vez de empilhar */
  while (!mesma(rota.real, rota.pilha)) {
    const a = rota.real, b = rota.pilha; let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++;
    const n = b.length > k ? a.length - 1 - k : a.length - k;
    if (n > 0) { rota.real = a.slice(0, a.length - n); await recuar(n); } else escrever(a.length <= k, b.slice(0, k + 1));
  }
  rota.ocupado = false;
}
function navegar(p) { rota.pilha = p; mostrarPilha(p); if (!rota.agendado) { rota.agendado = true; queueMicrotask(sincronizar); } }
addEventListener('popstate', e => {
  if (rota.eco) return rota.eco();
  const st = e.state, meu = st && st.app === 'lc' && Array.isArray(st.p);
  if (!meu && location.hash === endereco(rota.real)) return;                 /* eco do nosso location.hash */
  const destino = meu ? st.p : pilhaDoEndereco(location.hash); rota.real = meu ? st.p : [...rota.real, '?'];
  const seguir = () => navegar(semFolhas(destino));
  if (rota.pilha.at(-1).startsWith('f:')) { voltarNaFolha(meu ? destino : null, seguir); navegar(rota.pilha); }   /* recusou? repõe o passo */
  else seguir();
});
function iniciarRota() {   /* recarregar: o navegador devolve history.state; folha sem retomada sai sozinha */
  const st = history.state, meu = st && st.app === 'lc' && Array.isArray(st.p) && endereco(st.p) === (location.hash || '#lista');
  rota.real = meu ? st.p : ['?']; navegar(semFolhas(meu ? st.p : pilhaDoEndereco(location.hash)));
}
```
- `mostrarPilha(p)` (a escrever): valida os IDs (inexistente: corta no pai, avisa e grava a pilha cortada em `rota.pilha`), guarda rolagem e `data-k` focado por rota, deriva `ui.tela`/`ui.det`, põe `document.title`, chama `render()` **só se a parte sem folhas mudou** e restaura rolagem e foco.
- `voltarNaFolha(destino, seguir)`: se `destino` é a pilha atual menos uma folha, `tentarFechar()`; senão, `tentarFechar(seguir)`. Em `tentarFechar`, pergunta já aberta **e** sem `depois`: `f.pergunta = null; peF1()` (Voltar volta à edição). Com `depois`, só troca o destino.
- Na retomada de F1, chamar `iniciarRota()` antes de `abrirF1`, sem esperar: os dois ajustes se juntam num só.
- **Android:** o Chrome recente trata Voltar com `showModal()` aberto como `cancel`, sem mexer no histórico. O ouvinte `cancel` da v1 já chama `tentarFechar`, e a pilha tira o passo. Não criar um segundo tratamento [O, confirmar em aparelho].
- **Limite:** navegadores podem pular, no botão Voltar, passos criados sem toque da pessoa. Afeta endereço aberto direto (Voltar pode sair em vez de ir ao pai; a seta sempre funciona) e dois Voltar seguidos na pergunta do painel de computador. O rascunho de F1 cobre a perda.
## 3. Dois conjuntos, migração e abas do navegador
| Chave | Conteúdo |
|---|---|
| `lista-compras` | Dados **próprios**. Mesma chave da v1: quem já usa não depende de cópia para continuar |
| `lista-compras:exemplo` | Conjunto de exemplo, criado só ao entrar nele |
| `lista-compras:rascunhos`, `…:rascunhos-exemplo` | Rascunhos de cada conjunto |
| `lista-compras:prefs` | `{ modo, viu, ultimoBackup, faixaInstalar }` |
| `lista-compras:tema` | `claro` ou `escuro`; ausente = automático. Separada, para o script do `<head>` |

O formato de `dados` não muda (`versao: 1`). `modo` é lido ao abrir e depois vive na memória de cada aba: sair do exemplo numa aba não troca o conjunto da outra. "Mudou algo no exemplo": marcar `exemploMudou` em `prefs` no primeiro `aplicar` feito nesse modo.
Código: `engineering2.js`, bloco A.
- `carregar` preenche `ultimoCru`; se a migração lançar erro (sem espaço), seguir em `modo = 'exemplo'` lendo a chave antiga em memória, sem gravar. Chamar `adotarDeFora()` também em `storage` (chave ativa ou `null`), `pageshow` e ao voltar a ficar visível; se `true`, `render()`. Folha com rascunho fica; F1 sem item fecha com aviso. Tema segue o evento de `K.tema`.
- `alternar` usa o estado visto: decidir `const pegar = it.status !== 'carrinho'` **fora** de `aplicar` e gravar esse valor. Se inverter dentro, duas abas desmarcam uma à outra.
- **Decisão a confirmar:** quem vinha da v1 com exemplo abre direto no modo exemplo, com a faixa, e não em F7. Pode ter anotado itens reais ali, e eles pareceriam apagados. F7 aparece ao sair do exemplo.
## 4. Backup
`{ formato: 'lista-compras-backup', versao: 1, criadoEm: ISO, dados }`. A validação **reconstrói** o objeto só com campos conhecidos e recusa o arquivo inteiro ao primeiro erro; não conserta em silêncio. Confere tipos, limites, datas reais, IDs únicos e referências, e que só há compra aberta com item no carrinho. Os motivos são os quatro de F6.
Código: `engineering2.js`, bloco B.
- `compra.listaId` pode apontar para lista já excluída: não exigir. Recusar arquivo acima de 5 MB antes de ler (`file.size`). Limpar `input.value` após cada escolha, senão o mesmo arquivo não dispara de novo.
- Substituir e Apagar tudo: `comDesfazer` com troca total e rascunhos limpos. Com dados ilegíveis `aplicar` recusa: gravar por `gravarDados`, só então `ui.erroLeitura = false`; Desfazer regrava o **texto bruto** anterior. Sem alterar tema nem `prefs`.
- **Baixar:** `Blob` + `<a download>` no clique, `revokeObjectURL` após 60 s. O bloqueio pela moldura **não gera erro**: se `window !== window.parent`, não tentar; mostrar direto "Não deu para baixar aqui." com texto e Copiar. Fora dela, dizer "Download iniciado". Só aí gravar `ultimoBackup`; copiar não conta como backup.
## 5. CSV e resumo
Código: bloco C.
- Somar em centavos (`resumo`), nunca pelos textos. O apóstrofo pode ficar visível na célula; é o preço de nunca virar fórmula. Ao **copiar**, tirar o BOM.
- CSV, resumo e tela recebem o mesmo vetor de `filtrar()`; assim o critério 42 não depende de repetir a regra. No exemplo: `exemplo-compras-AAAA-MM-DD.csv` e primeira linha "Dados de exemplo" só no texto, para não quebrar a planilha.
## 6. Tema e séries
No `<head>`, **antes** do `<style>`: `<script>try{var t=localStorage.getItem('lista-compras:tema');if(t==='claro'||t==='escuro')document.documentElement.dataset.tema=t}catch(e){}</script>`. Usar `data-tema`, nunca escrever em `data-theme`, que é da moldura. Ordem: escolha da pessoa, moldura, sistema. Trocar os dois seletores escuros de `estilo.css` (linhas 7 e 12):
```css
@media (prefers-color-scheme:dark){:root:not([data-theme=light],[data-tema=claro]){/* escuro */}}
:root[data-theme=dark]:not([data-tema=claro]),:root[data-tema=escuro]{/* escuro */}
```
Repetir os mesmos tokens nos dois blocos. Com escolha manual, pôr a mesma cor nos dois `meta[name=theme-color]`; em Automático, devolver as originais.
Código: `engineering2.js`, bloco D.
- `mercadoId`: `undefined` = todos, `null` = Sem mercado. A variação em Preços usa o mesmo filtro: `variacao(registros(pid).filter(...))`, **sem** o período.
- `parcial` precisa aparecer em texto ("dezembro, até hoje"): sem isso o mês incompleto parece queda. Os subtotais por mês da lista saem desta mesma série. Uma compra só: sem gráfico mensal. Gráfico por item segue com mínimo de 4 pontos.
## 7. Pendências da v1
- **M7:** `rasc.f2[listaId] = { compraId, data, mercadoId, novo, tirar: [...] }` (Set não vira JSON), gravado a cada mudança de `seletorMercado`, `campoData` e "sai da lista". Em `abrirF2`, usar só se `compraId === compraAberta.id`; mercado que não existe mais volta ao padrão; `tirar` filtra itens ainda na lista. Fechar ou desmarcar tudo troca o `compraId`, então o rascunho velho nunca volta; apagar mesmo assim.
- **M8:** seção 2. **M5:** um ouvinte central, em vez de um conserto por botão (`engineering2.js`, bloco E).
## 8. Testes
- **Entram no modo exemplo:** todos os casos que chamam `nova()` sem `init` de dados, pois usam Leite, Arroz, `mB`, 7 compras. Fazer dentro de `nova()`: `await p.evaluate(c => demo.cenario(c), cenario || 'exemplo')`, com `demo.cenario` ligando `modo: 'exemplo'` em `prefs`; assim `reload()` (C22, retomada) continua no exemplo.
- **C1** (`vazio`): passar para dados próprios. **Moldura:** antes de marcar, tocar em "Ver com dados de exemplo". **Dados ilegíveis:** fica em dados próprios. **`#b-limpar`** (revisão): trocar por Sair do exemplo; o Desfazer do exemplo deixa de existir, porque nada é apagado.
- **Mudam de seletor:** `relatorio` → `compras` em C5, C15, C17 (parte), compra, larguras; → `precos` em C6/C7, C18/C19/C26, C17 (parte), M2. `#s-var` e `#s-qtd` viram uma lista só. `p.dados()` lê `lista-compras:exemplo`.
- **C16 e revisão:** voltar de detalhe agora é assíncrono no histórico; esperar pelo elemento, não por `history.length`.
- **Novos:** critérios 29 a 54, mais migração da v1 (própria, exemplo, ilegível, sem espaço), duas abas, backup truncado e rotas nas três formas de abrir da seção 9.
## 9. O que foi testado e o que não foi
Chrome com Playwright, em 21/12/2026, com o código deste arquivo e de `engineering2.js`. Todos os casos passaram.
- **Rotas**, em quatro formas de abrir (http, arquivo do disco, iframe `allow-scripts allow-same-origin`, `srcdoc` só com `allow-scripts`): abas, detalhe em cadeia, F2 → F1 → F2, fechar compra em um passo, F1 com valor não salvo, sair do app na Lista. Recarregar e endereço digitado: nas três primeiras. No `srcdoc` a navegação fica só no histórico, sem hash. `mostrarPilha` e `voltarNaFolha` eram versões mínimas de teste.
- **Sobre a v1 carregada:** migração (repetida, ilegível, sem espaço), backup de ida e volta e 13 arquivos recusados pelo motivo certo, CSV com soma igual ao total, séries, duas abas com evento atrasado, Desfazer após outra aba gravar, foco por teclado e toque.
- **Tema:** 18 combinações de sistema, moldura e escolha, já certas no `<head>`.
- **Não testado:** a moldura real de publicação, Voltar físico em Android e iPhone, CSV aberto em planilha, e a integração em `app.js` (M7 e retomada de F1 com rotas são só desenho).
