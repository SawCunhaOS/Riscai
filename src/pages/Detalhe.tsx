// The detail column: a purchase (its items, correct market or date, delete) or an item (variation, quantities, chart, purchases).
import { useLayoutEffect, useRef, useState } from 'react';
import { S, comDesfazer, depois, emit } from '@/app/store';
import { $, irDetalhe, mDuplo, tentarFechar } from '@/app/navegacao';
import { NOMES, navegar, pilha, semFolhas, type Aba } from '@/app/rota';
import { FaixaCel } from '@/app/Layout';
import { Icone } from '@/shared/ui/Icon';
import { brl, dataCurta, dataLonga, isoLocal, plural, validarData } from '@/shared/lib/format';
import { comparar, confirmados, ehEstimado, fraseVariacao, medida, quantidade, resumo, sufixo, textoMedida, textoMeta, textoPct, textoPorMedida, textoPreco, textoQtd, textoQuantidades, textoResumo, textoTotal, tudoSemPreco, variacao, type ComPreco } from '@/shared/lib/calc';
import { nomeMercado, origemCompra, produto, recentes, registros, tituloCompra } from '@/shared/lib/model';
import { dadosGrafico, type PontoGrafico } from '@/features/precos/lib/precos';
import { resolverMercado } from '@/features/lista/lib/acoes';
import { abrirF1 } from '@/features/item/item';
import { CampoData, SeletorMercado } from '@/features/fechar/Campos';
import { CasaDet } from '@/features/receitas/CasaDet';
import { DetReceita } from '@/features/receitas/DetReceita';
import { detalheAtual } from './comum';

const nm = (id: string | null | undefined) => nomeMercado(S.dados, id);
export const TitDet = ({ t }: { t: string }) => S.det.length ? <h1 className="tit" tabIndex={-1}>{t}</h1> : <h2 className="tit" tabIndex={-1}>{t}</h2>;

export function Detalhe() {
  const at = S.tela === 'lista' || S.tela === 'ajustes' || S.tela === 'recebida' ? null : detalheAtual();
  if (!at) return <section id="detalhe" className="fora-lista" aria-label="Detalhe" />;
  const p = semFolhas(pilha()), volta = S.det.length > 1 || !mDuplo.matches, pai = p[p.length - 2] ?? 'lista';
  const rotulo = NOMES[pai as Aba] ?? (pai.startsWith('item-') ? produto(S.dados, pai.slice(5)).nome : 'Compra');
  return (
    <section id="detalhe" className="fora-lista" aria-label="Detalhe" data-t={at.t}>
      <FaixaCel />
      <div className={'det' + (volta ? '' : ' det-raiz')}>
        {volta && <div className="det-topo"><button type="button" className="btn-icone" data-k="volta" aria-label={'Voltar para ' + rotulo} onClick={() => tentarFechar(() => navegar(semFolhas(pilha()).slice(0, -1)))}><Icone n="volta" /><span>{rotulo}</span></button></div>}
        {at.t === 'compra' ? <DetCompra key={at.id} id={at.id} /> : at.t === 'casa' ? <CasaDet key="casa" /> : at.t === 'receita' ? <DetReceita key={at.id} id={at.id} /> : <DetProduto key={at.id} pid={at.id} />}
      </div>
    </section>
  );
}

function DetCompra({ id }: { id: string }) {
  const c = S.dados.compras.find((x) => x.id === id); if (!c) return null;
  const r = resumo(c.itens), ed = S.edCompra;
  const salvar = async () => {
    const e = S.edCompra; if (!e) return;
    e.erroData = validarData(e.data); if (e.erroData) { emit(); depois(() => $('#ed-data')?.focus()); return; }
    S.edCompra = null;
    if (!await comDesfazer('Compra corrigida.', (d) => { const x = d.compras.find((y) => y.id === id)!; x.mercadoId = resolverMercado(d, e); x.data = e.data; })) { S.edCompra = e; emit(); }
    else depois(() => $('[data-k=ed-abrir]')?.focus());
  };
  const excluir = () => {
    S.confExcluir = false; const velha = semFolhas(pilha()), pai = velha.filter((x) => x !== 'compra-' + id);
    void comDesfazer('Compra excluída.', (d) => { d.compras = d.compras.filter((x) => x.id !== id); }, { depois: () => navegar(velha) }).then((ok) => {
      if (ok) { navegar(pai.length > 1 ? pai : ['lista', 'compras']); depois(() => $('#toast-acao')?.focus()); }
    });
  };
  const edicao = () => S.edCompra!;
  return <>
    <TitDet t={tituloCompra(S.dados, c)} />
    <p className="apoio">{dataLonga(c.data) + ' · ' + origemCompra(S.dados, c)}</p>
    <p className="total-det" id="det-total">{textoTotal(c.itens)}</p>
    <p className="apoio">{[plural(c.itens.length, 'item', 'itens'), !tudoSemPreco(c.itens) && textoResumo(r)].filter(Boolean).join(' · ')}</p>
    {ed ? <div className="bloco">
      <SeletorMercado s={edicao} prefixo="ed" /><CampoData s={edicao} id="ed-data" />
      <div className="fila" style={{ marginTop: 16 }}>
        <button type="button" className="btn" onClick={() => void salvar()}>Salvar</button>
        <button type="button" className="btn-txt" onClick={() => { S.edCompra = null; emit(); depois(() => $('[data-k=ed-abrir]')?.focus()); }}>Cancelar</button>
      </div></div>
      : <button type="button" className="btn-txt" data-k="ed-abrir" onClick={() => { S.edCompra = { mercadoId: c.mercadoId, novo: null, data: c.data }; emit(); depois(() => $('#ed-mercado')?.focus()); }}>Corrigir mercado ou data</button>}
    <section className="sec">
      <h2>Itens</h2>
      <p className="apoio">Toque no preço para corrigir ou no nome para ver o histórico.</p>
      <ul>{c.itens.map((i) => <li key={i.id} className="lin-item">
        <button type="button" className="nome-b" data-k={'h' + i.id} aria-label={'Histórico de ' + i.nome + ', ' + textoMeta(i)} onClick={(e) => { e.currentTarget.focus({ preventScroll: true }); irDetalhe({ t: 'produto', id: i.produtoId }); }}><b>{i.nome}</b><small>{textoMeta(i)}</small></button>
        <button type="button" className={'preco' + (i.preco == null ? ' sem' : ehEstimado(i) ? ' est' : '')} data-k={'p' + i.id} aria-label={'Corrigir ' + i.nome + ', ' + (i.preco == null ? 'sem preço' : textoPreco(i))}
          onClick={(e) => abrirF1({ tipo: 'compra', compraId: c.id, id: i.id }, e.currentTarget)}><span>{textoPreco(i)}</span></button>
      </li>)}</ul>
    </section>
    <div className="sec">
      {S.confExcluir ? <div className="bloco">
        <p><strong>Excluir esta compra?</strong>{S.confExcluir === 'ultimo' ? ' Este é o último item dela.' : ''} O total e a variação de preços vão mudar.</p>
        <div className="fila" style={{ marginTop: 8 }}>
          <button type="button" className="btn-2 perigo" data-k="exc-sim" onClick={excluir}>Excluir compra</button>
          <button type="button" className="btn-txt" onClick={() => { S.confExcluir = false; emit(); depois(() => $('[data-k=exc]')?.focus()); }}>Manter</button>
        </div></div>
        : <button type="button" className="btn-txt perigo" data-k="exc" onClick={() => { S.confExcluir = true; emit(); depois(() => { const b = $('[data-k=exc-sim]'); b?.scrollIntoView({ block: 'nearest' }); b?.focus(); }); }}>Excluir compra</button>}
    </div>
  </>;
}

function DetProduto({ pid }: { pid: string }) {
  const regs = registros(S.dados, pid).sort(recentes), conf = confirmados(regs), va = variacao(regs), fr = fraseVariacao(va, nm), saida = [];
  if (fr && va.tipo !== 'nenhuma' && va.ok) {
    saida.push(<p key="c" className={'conclusao ' + fr.classe} id="conclusao">{fr.titulo}</p>,
      <p key="de">De <strong>{textoPorMedida(va.de)}</strong> para <strong>{textoPorMedida(va.atual)}</strong>{va.tipo === 'mesmo_mercado' ? '' : '.'}</p>,
      <p key="a" className="apoio">{fr.apoio}</p>);
    const prim = va.tipo === 'mesmo_mercado' ? conf.filter((r) => r.mercadoId === va.atual.mercadoId).pop() : undefined;
    if (prim && prim.compraId !== va.de.compraId) { const cc = comparar(prim, va.atual); if (cc.ok) saida.push(<p key="d" className="apoio" id="desde" style={{ marginTop: 8 }}>{'Desde ' + dataLonga(prim.data) + ', ' + (cc.dir ? (cc.dir > 0 ? 'subiu ' : 'caiu ') + brl(Math.abs(cc.dif)) + sufixo(medida(prim).tipo) + ' (' + textoPct(cc.pct) + ')' : 'está igual') + ' no mesmo mercado.'}</p>); }
  } else if (fr && va.tipo !== 'nenhuma') {
    const falta = [va.de, va.atual].find((v) => v.modo === 'un' && !v.emb);
    saida.push(<p key="c" className="conclusao" id="conclusao">{fr.titulo}</p>,
      <p key="v">{`${brl(va.de.preco)} em ${dataCurta(va.de.data)} (${textoQtd(va.de)}) e ${brl(va.atual.preco)} em ${dataCurta(va.atual.data)} (${textoQtd(va.atual)}).`}</p>,
      <p key="a" className="apoio">{fr.apoio}</p>);
    if (!va.ok && va.motivo === 'falta_embalagem' && falta) saida.push(<button key="i" type="button" className="btn-2" style={{ marginTop: 12 }} data-k="informar" onClick={(e) => abrirF1({ tipo: 'compra', compraId: falta.compraId, id: falta.id }, e.currentTarget, { abreEmb: true })}>{'Informar o tamanho de ' + dataCurta(falta.data)}</button>);
  } else if (conf.length) saida.push(<p key="c" className="conclusao">{brl(conf[0].preco) + (conf[0].modo === 'kg' ? '/kg' : '')}</p>, <p key="a" className="apoio">A variação aparece na próxima compra com preço confirmado.</p>);
  else saida.push(<p key="a" className="apoio" style={{ marginTop: 12 }}>Ainda não há preço confirmado. Toque em um registro para informar.</p>);
  const ns = regs.length, prim = regs[ns - 1], total = resumo(regs).total;
  const porM: ComPreco[] = []; conf.forEach((r) => { if (!porM.some((x) => x.mercadoId === r.mercadoId)) porM.push(r); });
  const g = dadosGrafico(regs);
  return <>
    <TitDet t={produto(S.dados, pid).nome} />
    {saida}
    <section className="sec"><h2>Quanto você compra</h2>
      <p id="qtd-total"><strong>{textoQuantidades(quantidade(regs))}</strong>{' em ' + plural(ns, 'compra', 'compras') + (ns > 1 && prim ? ', desde ' + dataLonga(prim.data) : '')}</p>
      {regs.length > 0 && total > 0 && <p className="apoio">{'Total gasto: ' + brl(total)}</p>}</section>
    {porM.length > 0 && <section className="sec"><h2>{porM.length > 1 ? 'Último preço em cada mercado' : 'Último preço'}</h2>
      <ul className="mercados">{porM.map((r) => <li key={r.mercadoId ?? '-'}><span>{nm(r.mercadoId)}<small>{dataCurta(r.data)}</small></span><strong>{textoPorMedida(r)}</strong></li>)}</ul></section>}
    {g && <section className="sec"><h2>{'Preço por ' + (({ massa: 'quilo', volume: 'litro' } as Record<string, string>)[g.tipo] ?? 'unidade')}</h2><Grafico g={g} /></section>}
    <section className="sec"><h2>Compras deste item</h2>
      <ul className="regs">{regs.map((r) => <li key={r.compraId + r.id}>
        <button type="button" className="linha-rel" data-k={'r' + r.compraId + r.id} onClick={(e) => { e.currentTarget.focus({ preventScroll: true }); irDetalhe({ t: 'compra', id: r.compraId }); }}>
          <span><b>{dataLonga(r.data)}</b><small>{nm(r.mercadoId)}</small><small>{textoQtd(r)}</small></span>
          <span className="val">{r.preco == null ? 'sem preço' : <>{(r.precoConf ? '' : '~ ') + brl(r.preco) + (r.modo === 'kg' ? '/kg' : '')}<small>{!r.precoConf ? 'estimado' : medida(r).tipo !== 'embalagem' && r.modo === 'un' ? textoPorMedida({ ...r, preco: r.preco }) : ''}</small></>}</span>
        </button></li>)}</ul></section>
  </>;
}

/* ---------- chart: own SVG, as the prototype; shapes and dashes tell the markets apart, hollow is an estimate ---------- */
const Forma = ({ m, x, y, r, cls }: { m: number; x: number; y: number; r: number; cls: string }) => m === 0 ? <circle cx={x} cy={y} r={r} className={cls} />
  : m === 1 ? <rect x={x - r + .5} y={y - r + .5} width={2 * r - 1} height={2 * r - 1} className={cls} /> : <path d={`M${x} ${y - r - 1}L${x + r + 1} ${y + r}H${x - r - 1}Z`} className={cls} />;

const Leg = ({ m, t, cls = 'pt' }: { m: number; t: string; cls?: string }) => <span><svg viewBox="0 0 14 14"><Forma m={m} x={7} y={7} r={5} cls={cls} /></svg>{t}</span>;

function Grafico({ g }: { g: NonNullable<ReturnType<typeof dadosGrafico>> }) {
  const caixa = useRef<HTMLDivElement>(null), [W, setW] = useState(0), [on, setOn] = useState(g.pts.length - 1);
  useLayoutEffect(() => {
    const el = caixa.current; if (!el) return;
    const medir = () => setW(el.clientWidth); medir();
    const ro = new ResizeObserver(medir); ro.observe(el); return () => ro.disconnect();
  }, []);
  const un = sufixo(g.tipo), H = 200, vs = g.pts.map((p) => p.v), mn = Math.min(...vs), mx = Math.max(...vs), folga = (mx - mn || mx * .1) * .12, lo = Math.max(0, mn - folga), hi = mx + folga, E = 74, D = 14, T = 12, B = 30;
  const xs = g.pts.map((p) => p.x), x0 = Math.min(...xs), x1 = Math.max(...xs), X = (x: number) => x1 === x0 ? (E + W - D) / 2 : E + 8 + (x - x0) / (x1 - x0) * (W - E - D - 8), Y = (v: number) => T + (hi - v) / (hi - lo) * (H - T - B);
  const frase = (p: PontoGrafico) => dataCurta(p.r.data) + ': ' + brl(p.v) + un + (p.est ? ' estimado' : '') + ', ' + nm(p.r.mercadoId) + (p.r.emb ? ', embalagem de ' + textoMedida(p.r.emb.tipo, p.r.emb.base) : '');
  const perto = (e: React.PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; let k = 0, d = 1e9; g.pts.forEach((p, i) => { const q = Math.hypot((X(p.x) - px) * 2, Y(p.v) - py); if (q < d) { d = q; k = i; } }); setOn(k); };
  const temEst = g.pts.some((p) => p.est), est = g.pts.find((p) => p.est);
  return <>
    <p className="leitura" id="leitura" aria-live="polite">{W ? frase(g.pts[Math.min(on, g.pts.length - 1)]) : ''}</p>
    <div className="graf" id="graf" ref={caixa}>
      {W > 0 && <>
        <svg viewBox={`0 0 ${W} ${H}`} height={H} role="group" aria-label="Gráfico do preço ao longo do tempo. Os mesmos valores estão na lista abaixo." onPointerMove={perto} onPointerDown={perto}>
          {[mx, (mx + mn) / 2, mn].filter((v, i, a) => !i || a[0] !== v).map((v, i) => <g key={'e' + i}><line x1={E} x2={W} y1={Y(v)} y2={Y(v)} className="eixo" /><text x={E - 8} y={Y(v) + 5} textAnchor="end">{brl(v)}</text></g>)}
          <text x={X(x0) - 8} y={H - 6}>{dataCurta(isoLocal(new Date(x0)))}</text>
          {x1 > x0 && <text x={W} y={H - 6} textAnchor="end">{dataCurta(isoLocal(new Date(x1)))}</text>}
          {g.vis.map((_, m) => { const ps = g.pts.filter((p) => p.m === m && !p.est); return ps.length > 1 ? <path key={'l' + m} className="lin" strokeDasharray={[undefined, '7 5', '2 5'][m]} d={ps.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join('')} /> : null; })}
          {g.pts.map((p, i) => <g key={'p' + i} tabIndex={0} role="img" aria-label={frase(p)} onFocus={() => setOn(i)}>
            <rect x={X(p.x) - 22} y={Y(p.v) - 22} width={44} height={44} fill="transparent" />
            <Forma m={p.m} x={X(p.x)} y={Y(p.v)} r={5} cls={'pt' + (p.est ? ' vazado' : '') + (i === on ? ' on' : '')} />
          </g>)}
        </svg>
        <div className="legenda">{g.vis.map((id, m) => <Leg key={m} m={m} t={nm(id || null)} />)}{temEst && est && <Leg m={est.m} t="Vazado: preço estimado" cls="pt vazado" />}</div>
        <p className="selo" style={{ marginTop: 4, whiteSpace: 'normal' }}>{(lo > 0 ? 'A escala não começa em zero.' : '') + (g.fora ? ' Outros mercados estão só na lista abaixo.' : '')}</p>
      </>}
    </div>
  </>;
}
