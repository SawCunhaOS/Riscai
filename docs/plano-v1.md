# Riscaí v1.0.0: o que sai

*Pegou? Riscaí.* App de lista de compras de mercado. Sem conta, sem senha e sem servidor: tudo fica só no aparelho.

Fonte da verdade do comportamento e do visual: o protótipo validado (`docs/prototipo/riscai.html`, 238 testes em `docs/prototipo/testes/`) e `docs/design/DESIGN.md` (as "Decisões finais do dono" no topo vencem o resto). A v1.0.0 tem **tudo** o que o protótipo faz, mais o que o protótipo não podia fazer por ser uma página dentro de moldura.

## Tudo o que o protótipo já faz (tem que continuar igual)
- **Lista:** várias listas; anotar; marcar com um toque (risco uva, desce ao carrinho 1 s após o último toque); preço estimado "~" pela última compra; item por unidade ou por kg; embalagem; "Não encontrei"; total do carrinho; Desfazer.
- **Fechar compra:** mercado (já vem o último), data, preços a conferir, o que fica na lista; rascunho guardado.
- **Avulsas:** compra de um item sem lista, mercado opcional, entra em Compras e Preços.
- **Compras:** gasto por mês em colunas, filtros de período e mercado, extrato por mês, detalhe com correção e exclusão.
- **Preços:** cada item com variação (mesmo mercado; "sem mercado" compara com "sem mercado"), minigráfico com 4+ preços comparáveis, busca, ordem, histórico do item.
- **Ajustes:** tema claro/escuro/automático, exportar CSV e texto, backup e restaurar com comparação, Como funciona, dados de exemplo separados, sobre e privacidade, Apagar tudo com Desfazer.
- **Abertura**, rotas com Voltar do aparelho, três layouts (celular, tablet, computador), zoom 200%, teclado, contraste AA.

## O que só existe no app de verdade (novo na v1.0.0)
- **Boas-vindas com cadastro (pedido do dono, 22/12/2026):** a primeira abertura é a tela de boas-vindas em 3 passos na mesma folha, com indicador de passo (`aria-current`), Voltar entre passos e Próximo/Começar no polegar. 1, o que é: a demonstração "Anotou, pegou, riscou.", o slogan e uma frase; "Ver com dados de exemplo" continua aqui. 2, como usar: 4 linhas (anota em casa; toca no item e ele risca; fecha com o mercado, Compras e Preços mostram gasto e o que subiu; Avulsas para o que comprou sem lista). 3, cadastro: **seu nome (obrigatório, até 40, erro "Escreva seu nome.")**, nome da primeira lista (opcional, já vem "Compra do mês") e mercado onde costuma ir (opcional). Enter avança. Ao concluir: cria a primeira lista com o nome escolhido, o mercado vira o mercado da lista (já vem no Fechar compra; e na avulsa quando não houver último), o nome vai para o perfil e a Lista abre com o campo de anotar focado. Tudo só no aparelho, sem conta nem servidor.
  - Voltar do aparelho no passo 2 ou 3 volta ao anterior; no passo 1 da primeira abertura fica na abertura (não há X: sai só pelo cadastro ou pelo exemplo). O modo exemplo não pede cadastro. Quem já tem dados próprios e nenhum nome não vê o cadastro à força: uma faixa na Lista, uma vez, pergunta "Como você quer ser chamado?" e leva a Ajustes > Você. "Como funciona" em Ajustes mostra os passos 1 e 2.
  - Onde o nome aparece: "Oi, <nome>. Sua lista está pronta." na Lista vazia (primeiro nome se for longo); Ajustes > Você (nome e mercado editáveis, mesmas regras); texto compartilhado "Lista de <nome>: <lista>"; lista recebida "Enviada por <nome>" (o link leva o nome, nunca o mercado).
  - Dados: `perfil: { nome, mercadoId? }` opcional nos dados próprios. Backup continua `lista-compras-backup` versão 1; perfil opcional na leitura e conferido campo a campo (o backup do protótipo, sem perfil, restaura igual). Apagar tudo apaga o nome também.
- **Instalável e offline:** manifesto, ícones (192, 512, maskable, apple-touch), service worker com cache do app; abrir sem internet funciona depois da primeira visita. Faixa "Instalar" com o pedido do navegador; no iPhone, os passos.
- **Dados guardados de verdade:** IndexedDB (`RiscaiDB`), com fallback em `localStorage`; pedir ao navegador para não apagar (`navigator.storage.persist`) depois do primeiro dado salvo; sincronizar entre abas.
- **Downloads de verdade:** CSV (UTF-8 com BOM, seguro contra fórmula) e backup JSON viram arquivo. Mesmo formato de backup do protótipo: o backup feito no protótipo restaura no app.
- **Compartilhar de verdade:** Web Share API quando existir; link real com a lista comprimida na URL (`lz-string`), sem preços. Quem abre o link vê a lista recebida (nome e itens) e escolhe "Salvar como lista minha" (cria uma lista nova; nome repetido ganha "(2)") ou "Agora não". Link inválido ou danificado: mensagem clara e caminho para o app.
- **Publicação:** GitHub Pages por GitHub Actions, no mesmo modelo do CuidadoTodoDia (develop + `release/X.Y.Z`; subir a versão publica, cria a tag e o Release). Versão no rodapé vem do `package.json`.
- **Página pronta para link:** título, descrição, Open Graph com imagem, `llms.txt`, `robots.txt`.

## Fora da v1.0.0
Idiomas além do pt-BR, Google Drive, PDF, lembretes e notificações, lista sincronizada entre pessoas, conta e servidor.

## Pendências do dono
- Pesquisar "Riscaí" no INPI (classes 9 e 42) antes de divulgar.
- Domínio: sem domínio próprio por enquanto (endereço do GitHub Pages). Para usar um subdomínio, criar o CNAME e avisar.
- Ativar Settings > Pages > Source = GitHub Actions; para o fluxo completo de release, criar a chave de deploy no secret `RELEASE_DEPLOY_KEY` e o ruleset, como no CuidadoTodoDia.
