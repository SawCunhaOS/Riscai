# Engenharia: protótipo da lista de compras (um HTML, CSS e JS puros)
Origem: **[S]** = skill react-pwa-designer · **[F]** = flow.md · **[O]** = opinião minha. Da skill valem só os princípios; React, shadcn, Tailwind, Zustand e as aprovações por fase ficam de fora, porque a stack já está decidida.

## 1. Recomendações em ordem de impacto
### 1.1 Um estado único, com inteiros, e compra fechada como cópia [F regras 3, 4, 7; formato O]
Motivo: quase todo critério de aceite depende de não confundir estimado, confirmado e sem preço, nem lista e histórico.
```
dados = { versao:1, listaAtivaId, exemplo:true, listas[], produtos[], mercados[], itens[], compras[] }
lista   = { id, nome, ultimoMercadoId|null, compraAberta: null | { id, data, avisoVistoEm } }
produto, mercado = { id, nome, chave }           // comuns a todas as listas; produto liga o histórico
item    = { id, listaId, produtoId, status:'pendente'|'carrinho'|'nao_encontrado', ordem, ...valores }
compra  = { id, listaId, listaNome, mercadoId|null, data, fechadaEm, itens:[{ id, produtoId, nome, ...valores }] }
valores = { modo:'un'|'kg', qtdUn, pesoG, pesoConf, emb:null|{ tipo:'massa'|'volume'|'contagem', base }, preco, precoConf }
```
- `preco`: centavos inteiros (por embalagem no modo `un`, por kg no modo `kg`) ou `null` = sem preço, nunca 0. `emb.base`: g, ml ou nº de unidades. `chave` = nome sem acento, minúsculo e com espaços simples; é ela que barra "Leite"/"leite" (C13).
- `data` = 'AAAA-MM-DD' montada com ano, mês e dia **locais**. `toISOString()` usa UTC e viraria o dia às 21h em Brasília. Centralizar em `hoje()`.
- Estimado ao adicionar = último preço **confirmado** do produto, junto com modo, quantidade e embalagem daquela compra. Só preço estimado no histórico: repete o valor, ainda como estimado. Trocar un/kg na F1 limpa o preço, pois ele muda de significado. Desmarcar só muda `status` (C9). Ao fechar, o que sobra volta a `pendente` e `precoConf`/`pesoConf` voltam a `false`: a confirmação vale só para aquela compra.
- `compraAberta` nasce na primeira marcação e volta a `null` se o carrinho esvaziar. O `id` dela vira o da compra: gravar por `id` impede duplicar ao tentar de novo (C21). Totais, estimados e variação são sempre calculados, nunca guardados.
### 1.2 Cálculo em funções puras, separadas da tela [O]
Motivo: rodapé, F1, F2, T2, T3 e T4 usam os mesmos números. O código abaixo foi executado contra C3, C4, C6, C7, C10, C18, C19 e C26.
```js
const totalItem = v => v.preco == null ? null : v.modo === 'kg' ? Math.round(v.pesoG * v.preco / 1000) : v.qtdUn * v.preco;
const ehEstimado = v => v.preco != null && (!v.precoConf || (v.modo === 'kg' && !v.pesoConf));
const resumo = vs => vs.reduce((r, v) => { const t = totalItem(v);
  t == null ? r.semPreco++ : (r.total += t, r.estimados += ehEstimado(v) ? 1 : 0); return r; }, { total: 0, estimados: 0, semPreco: 0 });
const medida = v => v.modo === 'kg' ? { tipo: 'massa', base: 1000 } : v.emb || { tipo: 'embalagem', base: 1 };
const fator = tipo => tipo === 'massa' || tipo === 'volume' ? 1000 : 1;            // exibe por kg, L ou un
const porMedida = v => { const m = medida(v); return { tipo: m.tipo, valor: v.preco * fator(m.tipo) / m.base }; };  // sem arredondar
function comparar(a, b) {                                                          // a = anterior, b = atual
  const x = medida(a), y = medida(b);
  if (x.tipo !== y.tipo) return { ok: false, motivo: [x.tipo, y.tipo].includes('embalagem') ? 'falta_embalagem' : 'medidas_diferentes' };
  const p = a.preco * y.base, q = b.preco * x.base;                                // inteiros: igualdade exata
  return { ok: true, dir: Math.sign(q - p), pct: (q / p - 1) * 100, dif: porMedida(b).valor - porMedida(a).valor };
}
function variacao(regs) {   // regs do produto: { data, fechadaEm, mercadoId, ...valores }
  const c = regs.filter(r => r.preco != null && r.precoConf)
    .sort((a, b) => b.data.localeCompare(a.data) || b.fechadaEm - a.fechadaEm);
  if (c.length < 2) return { tipo: 'nenhuma' }; const [atual, ...ant] = c, mesmo = atual.mercadoId && ant.find(r => r.mercadoId === atual.mercadoId), de = mesmo || ant[0];
  return { tipo: mesmo ? 'mesmo_mercado' : 'outro_mercado', de, para: atual, ...comparar(de, atual) };
}
const quantidade = vs => vs.reduce((q, v) => { const t = medida(v).tipo;           // soma por tipo, nunca mistura
  q[t] = (q[t] || 0) + (v.modo === 'kg' ? v.pesoG : v.qtdUn * medida(v).base); return q; }, {});
const muitoDiferente = (ultimo, novo) => { const c = comparar(ultimo, novo); return c.ok && (c.pct >= 100 || c.pct <= -50); };
```
- `mesmo_mercado` pode dizer "subiu", "caiu" ou "igual". `outro_mercado` só diz "a mais/a menos que no Mercado X" e não entra em ranking de altas (C26). Arredondar só ao exibir. Diferença que arredonde para 0,0% vira "menos de 0,1%", não "igual". T4 "desde o primeiro registro": `comparar` com o confirmado mais antigo do mesmo mercado; se não houver, usar o texto de outro mercado [O]. `Intl.NumberFormat('pt-BR')` para dinheiro, peso e %. Criar cada formatador uma vez.
### 1.3 Gravar antes de confirmar, com memória como plano B [F §4, §5; técnica O]
Motivo: dentro da moldura, só acessar `localStorage` pode lançar erro.
1. No início, testar leitura e escrita em `try/catch`. Falhou: modo **memória**. Tudo funciona, inclusive fechar compra, com o aviso do fluxo sobre não estar salvando.
2. `aplicar(mudanca)`: calcula o próximo estado sem alterar o atual → grava numa chave só → troca → renderiza. Se a gravação falhar **depois** de o teste ter passado, mantém o anterior e avisa: linha volta (T1), carrinho intacto (F2).
3. JSON ilegível: não sobrescrever; mostrar erro com Tentar de novo. Dados de exemplo só entram quando a chave não existe.
4. Desfazer guarda a operação inversa daquele trecho, não uma foto do app, senão apagaria marcações feitas depois. A mensagem fica até a próxima ação que altere dados ou até ser dispensada.
### 1.4 Atualizar o DOM por chave, sem recriar campos [O]
Motivo: refazer `innerHTML` a cada toque derruba foco, cursor, teclado e rolagem no corredor.
- A estrutura (campo de adicionar, rodapé, folhas) é HTML fixo. Só textos e linhas mudam, por região: `renderLista`, `renderTotal`, `renderListas`, `renderRelatorio`. `reconciliar(container, dados, chave, criar, atualizar)`: reaproveita `<li data-id>` e só move o nó que mudou de lugar. Mover um nó tira o foco: devolver com `focus({ preventScroll: true })`.
- Descida de ~1 s: `status` e total mudam na hora; `ui.assentando` (Map id → timer) segura a linha no grupo antigo. Novo toque cancela o timer; trocar de lista ou fechar resolve todos. Se a linha focada por teclado descer, o foco vai para a próxima pendente. Eventos por delegação. Nomes sempre com `textContent`: vêm do usuário e, no futuro, de links.
### 1.5 Linha com dois alvos irmãos e semântica nativa [F regra 2; semântica S]
Motivo: marcar e abrir preço não podem se confundir, nem existir botão dentro de botão.
- `<li>` = `<label>` com `<input type="checkbox">` e nome (ocupa a linha) + `<button>` do preço, com nome acessível completo ("Leite, 5,90 estimado, editar"). Alvos de 48 px [O]. Um `role="status"` anuncia o total e avisos; `role="alert"` só para erros; erro de campo com `aria-invalid` e `aria-describedby`. Contraste AA, foco visível, `prefers-reduced-motion`, nada só por cor [S].
### 1.6 Folhas com `<dialog>`, uma aberta por vez [S: diálogo com foco e Escape; detalhes O]
Motivo: foco, Escape e fundo inerte já vêm prontos no modo modal.
- Estreito: `showModal()`. Largo: o mesmo elemento com `show()`, como painel; a lista segue utilizável. Nesse modo, tratar Escape e devolver o foco à origem. Ao cruzar o breakpoint, fechar e reabrir com o rascunho.
- `autofocus` no título (`tabindex="-1"`), para o teclado não subir. F2 → F1 → F2 por `ui.folha.origem`, sem empilhar. "É isso mesmo?" e "Quer salvar?" são blocos **dentro** da folha. Tratar `cancel`, mas manter o rascunho também em `close`, pois um segundo Escape pode fechar mesmo assim.
- Não usar `alert/confirm/prompt` nem depender de envio de `<form>`: a moldura pode bloquear ambos. Usar clique no botão e tecla Enter (ignorando `isComposing`).
- Preço: `inputmode="numeric"`, só dígitos, preenchido pelos centavos. Peso: `inputmode="decimal"`, aceita vírgula ou ponto e vira gramas. Fonte ≥ 16 px evita zoom no iPhone.
### 1.7 Onde vive cada estado [S: estado no menor escopo que o usa; divisão O]
Motivo: separa o que sobrevive a um recarregamento do que pode se perder.
| Estado | Onde |
|---|---|
| Listas, itens, compras, mercados, lista ativa | `dados`, gravado |
| Texto no campo de adicionar (por lista), rascunho da F1 e origem, posição de rolagem | `rascunhos`, gravado em chave própria a cada ~300 ms e em `pagehide` |
| Tela, folha aberta, período, linha em descida, Desfazer, online | `ui`, só em memória; totais, variação e sugestões para repor são calculados |
### 1.8 Blocos e breakpoints [F telas largas; medidas O; celular primeiro S]
- Motivo: cada bloco é reaproveitado em mais de uma tela ou largura. Blocos: Topo (lista atual, compartilhar), CampoAdicionar, GrupoItens, LinhaItem, BarraTotal, Menu, Folha, CampoDinheiro, CampoPeso, SeletorMercado, TextoVariacao, Aviso, Desfazer, EstadoVazio.

| Largura | Lista | Relatório |
|---|---|---|
| até 719 px | 1 coluna, total e menu embaixo, folhas inferiores | 1 coluna; T3/T4 ocupam a tela |
| 720–1079 px | Lista + painel de 360 px; F3 pelo nome da lista | T2 + detalhe ao lado |
| 1080 px ou mais | Menu e listas (240 px) + lista (até 680 px) + painel (360 px) | Menu + T2 + detalhe |

- Só o miolo rola: `min-height: 0` no filho flexível [S]. Usar `100dvh` com `env(safe-area-inset-bottom)`; colunas do grid com posição explícita [S]. Nome em até 2 linhas, preço sem encolher.
### 1.9 Compartilhar com três degraus [F 0.C; técnica O]
- Motivo: menu de envio e cópia podem faltar na moldura. `textoLista(lista)` gera a prévia **e** o que é enviado, a partir de uma relação de campos permitidos: nome, itens não comprados e quantidade. Sem preço nem histórico (C27).
- Enviar: `navigator.share` direto no toque; `AbortError` é desistência, sem erro. Ausente ou bloqueado: explicar e mostrar o texto selecionável. Copiar: `clipboard.writeText` → `execCommand('copy')` → texto selecionável. Só dizer "Copiado" após sucesso. Link em domínio reservado (`https://exemplo.invalid/...`), rotulado como exemplo.
### 1.10 Dados de exemplo mínimos (fictícios, com selo em T1 e T2) [O]
Motivo: cada linha existe para tornar um critério verificável. Datas relativas a `hoje()`. A e B = "Mercado Exemplo A" e "B". Preços confirmados, salvo indicação.
| Produto | Compra 1 (há 40 dias, A) | Compra 2 (há 12 dias, A) | Compra 3 (há 5 dias, B) | Exercita |
|---|---|---|---|---|
| Arroz | 2 × 5 kg, 25,00 | 1 × 2 kg, 11,00 | – | C6, C7, C16 |
| Leite 1 L | 6,50 | 5,90 | – | caiu, C3, C11, C13 |
| Tomate (kg) | 1,000 kg, 8,00/kg | 0,800 kg, 8,00/kg | – | igual, C4 |
| Feijão 1 kg | 8,00 | – | 9,20 | C26: "R$ 1,20 a mais que no A" |
| Óleo 900 ml | 7,00 | 7,70 | 7,70 estimado | C18 |
| Detergente | 2,50, sem embalagem | 2,80, 500 ml | – | C19 |
| Manteiga 200 g | 5,90 | 59,00 (erro proposital) | – | C15 |

- As 3 compras vêm de **Compra do mês** (ativa, último mercado B: C25): Leite, Tomate, Arroz e Café (sem preço, C10) pendentes; Sabão em pó não encontrado. Carrinho vazio permite C14; marcar três exercita C5.
- **Feira**: Banana (kg, 1,000 kg estimado, 6,00/kg confirmado) e Alface (sem preço) no carrinho, compra aberta há 2 dias (C22, C23, C28).
- C1, C17 e C21 pedem outro ponto de partida: `demo.cenario('vazio' | 'uma-compra')` e `demo.falharProximaGravacao()` no console, sem controle novo na interface. C2, C8, C9, C12, C20, C24 e C27 usam os dados acima.
### 1.11 App definitivo (nota)
- Motivo: o sinal em mercado costuma ser ruim (briefing). Offline: service worker com a estrutura do app em cache e dados em IndexedDB [S]; pedir armazenamento persistente e oferecer cópia em arquivo, pois o navegador pode limpar dados [O]. Instalação: HTTPS, manifesto e ícones com dimensões reais iguais às declaradas [S]. Link: a cópia pode ir no fragmento da URL (`#`), que não é enviado ao servidor; exige versão, limite de tamanho e validação ao abrir. Link curto ou lista sincronizada exigiria servidor [O].

## 2. Inegociável e preferência
**Inegociável:** marcar com um toque, sem teclado nem folha; centavos e gramas inteiros; sem preço ≠ zero; estimado fora da variação; outro mercado nunca é "aumento"; compra fechada imutável, salvo correção nela; `id` único por fechamento; `try/catch` em armazenamento, envio e cópia; não recriar o campo em uso; `textContent`; botões e checkboxes nativos; selo de exemplo; nenhum recurso externo obrigatório para funcionar.

**Preferência:** breakpoints e larguras exatos; nomes de funções e blocos; tempo do rascunho; `show()` no painel largo; produtos em tabela separada; valores do exemplo (mantendo os casos cobertos).

## 3. Riscos e decisões pendentes
| # | Ponto | Opção segura adotada |
|---|---|---|
| R1 | O fluxo não tem tela para quem **abre** o link recebido, embora prometa ver e salvar | Só gerar link de exemplo; definir essa entrada antes do app definitivo |
| R2 | F1 não prevê corrigir o **nome** do item | Tirar da lista e anotar de novo; reavaliar |
| R3 | Na moldura, os dados podem sumir ao recarregar; C20 e §5 só são verificáveis com armazenamento ativo. Reabrir sem internet não é garantido | Aviso de modo memória; testar também o arquivo aberto direto |
| R4 | Botão voltar do Android pode sair da página em vez de fechar a folha | Voltar e Fechar visíveis; histórico do navegador só no app definitivo |
| D1 | Salvar a F1 mudando só a quantidade confirma o preço? | Não; confirma se o campo de preço foi tocado, mesmo com valor igual |
| D2 | "Sem mercado" nas duas compras conta como o mesmo? E na primeira compra de uma lista, qual vale? | Não conta: "mercado não informado", sem chamar de aumento. Começa em "Sem mercado", com os já usados a um toque |
| D3 | Estimado deve preferir o último mercado da lista? | Não; usa o último confirmado, de qualquer mercado |
| D4 | "Os estimados estão certos" confirma também os pesos? | Sim, preços e pesos do carrinho |
| D5 | Excluir a única lista | Criar uma vazia no lugar; histórico mantido; Desfazer |
| D6 | Mesmo mercado com embalagem incomparável, outro mercado comparável | Mostrar o motivo; não trocar a referência em silêncio |
