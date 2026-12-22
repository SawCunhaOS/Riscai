// Uso: PW=/pasta/com/playwright-core node capturas.mjs   (apaga e refaz ../shots)
import { createRequire } from 'node:module';
import { rmSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(process.env.PW + '/x.js')('playwright-core');
const URL_ = new URL('../../index.html', import.meta.url).href, out = new URL('../shots/', import.meta.url).pathname;
rmSync(out, { recursive: true, force: true }); mkdirSync(out);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const tams = [[360, 640], [390, 844], [820, 1180], [1180, 820], [1440, 900], [1920, 1080]];
let erros = 0;
for (const tema of ['light', 'dark']) for (const [w, h] of tams) {
  const cx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, locale: 'pt-BR', reducedMotion: 'reduce' }), p = await cx.newPage(); p.setDefaultTimeout(5000);
  p.on('pageerror', e => { erros++; console.log(w, e.message); }); p.on('console', m => m.type() === 'error' && (erros++, console.log(w, m.text())));
  const tira = async n => { await p.waitForTimeout(120); await p.screenshot({ path: `${out}${w}x${h}-${tema === 'light' ? 'claro' : 'escuro'}-${n}.png` }); }, aba = t => p.click(`.menu [data-tela=${t}]`), esc = () => p.keyboard.press('Escape');
  await p.goto(URL_); await p.evaluate(() => document.fonts.ready); await tira('01-abertura');
  await p.click('#f7-comecar'); await tira('02-lista-vazia'); await aba('compras'); await tira('03-compras-vazia'); await aba('precos'); await tira('04-precos-vazia'); await aba('lista');
  // Dados próprios parecidos com uso real: o exemplo, gravado como da pessoa.
  await p.evaluate(() => { const d = exemploCompleto(); d.exemplo = false; d.mercados[0].nome = 'Supermercado do bairro'; d.mercados[1].nome = 'Atacado da avenida'; d.mercados[2].nome = 'Padaria da praça'; aplicar(x => { Object.assign(x, d); }); });
  for (const n of ['Leite', 'Tomate', 'Café']) await p.locator('#rolagem .linha', { hasText: n }).locator('.marcar').click();
  await p.waitForTimeout(1300); await tira('05-lista-carrinho');
  await p.locator('#rolagem .linha', { hasText: 'Arroz' }).locator('.preco').click(); await tira('06-item'); await esc();
  await p.click('#b-fechar'); await tira('07-fechamento'); await esc();
  await aba('avulsas'); await tira('21-avulsas'); await aba('compras'); await p.selectOption('[data-k=fper]', 'tudo'); await tira('08-compras'); await p.click('#b-exportar'); await tira('09-exportar'); await esc();
  await p.locator('.linha-compra').nth(2).click(); await tira('10-compra');
  await aba('precos'); await tira('11-precos'); await p.locator('.linha-preco', { hasText: 'Arroz' }).click(); await tira('12-item-historico');
  await aba('ajustes'); await tira('13-ajustes'); await p.evaluate(() => { document.querySelector('#indice').scrollTop = 9999; }); await tira('14-ajustes-fim');
  await p.click('#aj-restaurar'); await tira('15-restaurar'); await p.click('#folha summary'); await p.fill('#f6-cola', await p.evaluate(() => { const g = dados; dados = { ...dados, compras: dados.compras.slice(0, 5) }; const t = textoBackup(); dados = g; return t; })); await p.click('#f6-conferir'); await tira('16-restaurar-conferencia'); await esc();
  await p.click('#aj-apagar'); await tira('17-apagar'); await esc();
  await p.click('#aj-exemplo'); await tira('18-exemplo'); await p.click('#b-compartilhar'); await tira('19-compartilhar'); await esc();
  if (w < 1200) { await p.click('.nome-lista'); await tira('20-listas'); await esc(); }
  await cx.close();
}
await b.close(); console.log('erros:', erros);
