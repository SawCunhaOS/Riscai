// Compras: how much was spent, month by month (columns), filters by period and market, purchases grouped by month.
import { S, depois, emit, porPrefs } from '@/app/store';
import { $, focarTela, irPara, mTablet, reduzido, abrir, tentarFechar } from '@/app/navegacao';
import { FaixaCel } from '@/app/Layout';
import { Icone, Marca } from '@/shared/ui/Icon';
import { brl, diaMes, fmtInt, maiuscula, mesCurto, nomeMes, plural } from '@/shared/lib/format';
import { resumo, textoAvisos, textoTotal, tudoSemPreco } from '@/shared/lib/calc';
import { origemCompra, tituloCompra, type Compra } from '@/shared/lib/model';
import { fraseMes, serieMensal, type Mes } from '@/features/compras/lib/compras';
import { faixaInstalarVisivel, instalar, situacaoInstalar } from '@/features/install/install';
import { Cab, Filtros, NadaNoFiltro, TelaVazia, abreLinha, atual, filtrado } from './comum';

export const abrirF5 = (tudo: boolean, origem: HTMLElement) => tentarFechar(() => abrir({ tipo: 'f5', tudo }, origem));

const itensMes = (x: Mes) => x.compras.flatMap((c) => c.itens), totalMes = (x: Mes) => textoTotal(itensMes(x)).replace('Sem', 'sem');
/** Months in a row, zero where nothing was bought; up to 6 on a phone, 12 on wider screens. */
function colunas({ cs, desde }: { cs: Compra[]; desde: string }) {
  const todos = serieMensal(cs, desde); while (todos.length && !todos[0].n) todos.shift();
  if (todos.filter((x) => x.n).length < 2) return null;
  const larg = ($('#indice')?.clientWidth ?? 390) - (mTablet.matches ? 88 : 32), max = Math.max(3, Math.min(mTablet.matches ? 12 : 6, Math.floor(larg / 50)));
  const serie = todos.slice(-max), cheios = serie.filter((x) => x.n);
  if (!cheios.length) return null;
  const sel = serie.find((x) => x.mes === S.mes) ?? cheios[cheios.length - 1], maior = Math.max(1, ...serie.map((x) => x.total)), topo = serie.find((x) => x.total === maior);
  return {
    sel: sel.mes, n: serie.length,
    el: <div className="graf-mes">
      <p className="frase-mes" id="frase-mes" role="status">{fraseMes(todos, sel)}</p>
      <div className={'cols' + (serie.length > 6 ? ' muitas' : '')} role="group" aria-label="Gasto por mês">
        {serie.map((x) => <button key={x.mes} type="button" className="col" data-k={'mes' + x.mes} aria-pressed={x === sel}
          aria-label={maiuscula(nomeMes(x.mes)) + ', ' + (x.n ? totalMes(x) + ', ' + plural(x.n, 'compra', 'compras') : 'sem compras') + (x.parcial ? ', ' + x.parcial : '')}
          onClick={() => { S.mes = S.mes === x.mes ? null : x.mes; emit(); }}>
          <span className="trilho">
            <span className="v">{x.n ? tudoSemPreco(itensMes(x)) ? '–' : (serie.length <= 4 || x === sel || x === topo ? 'R$\u00a0' + fmtInt.format(x.total / 100) : '') : x === sel ? 'R$\u00a00' : ''}</span>
            <i style={{ height: x.total ? `calc(2px + ${(x.total / maior).toFixed(4)}*(100% - 26px))` : '2px' }} />
          </span>
          <span className="m">{mesCurto(x.mes)}</span><span className="parc">{x.parcial ? 'parcial' : ''}</span>
        </button>)}
      </div>
      {sel.n > 0 && <button type="button" className="btn-txt ver-mes" data-k="ver-mes" onClick={() => { const s = $(`#indice [data-mes="${sel.mes}"]`); if (!s) return; s.scrollIntoView({ block: 'start', behavior: reduzido() ? 'auto' : 'smooth' }); s.querySelector('h2')?.focus({ preventScroll: true }); }}>{'Ver compras de ' + nomeMes(sel.mes)}</button>}
      {todos.length > serie.length && <p className="apoio">{'Mostrando os últimos ' + serie.length + ' meses. Os outros estão na lista abaixo.'}</p>}
    </div>,
  };
}

/** Shown once, after the first purchase; "Ver como" leads to the steps in Ajustes. */
function FaixaInstalar() {
  if (!faixaInstalarVisivel()) return null;
  const s = situacaoInstalar(), some = () => porPrefs({ faixaInstalar: 'vista' });
  const ir = () => {
    some(); if (s === 'pode') { void instalar(); return; }
    irPara('ajustes'); depois(() => { const n = $('#aj-instalar'); if (n) { n.tabIndex = -1; n.focus(); n.classList.add('destaque'); } });
  };
  return (
    <div className="grupo instalar" id="faixa-instalar">
      <Marca classe="m36 cor" /><span className="l1">Ponha o Riscaí na tela inicial</span>
      <button type="button" className="btn-txt" data-k="inst" onClick={ir}>{s === 'pode' ? 'Instalar' : 'Ver como'}</button>
      <button type="button" className="btn-icone" aria-label="Dispensar" data-k="inst-x" onClick={() => { some(); emit(); depois(() => focarTela()); }}><Icone n="x" /></button>
    </div>
  );
}

export function ComprasPage() {
  if (!S.dados.compras.length) return <><Cab titulo="Compras" /><FaixaCel /><TelaVazia classe="colunas" titulo="Sua primeira compra vai aparecer aqui." texto="Feche uma compra para ver quanto gastou, mês a mês." /></>;
  const { cs, desde } = filtrado(), todosItens = cs.flatMap((c) => c.itens), r = resumo(todosItens), nada = tudoSemPreco(todosItens);
  const topo = <Cab titulo="Compras"><button type="button" className="btn-icone" data-k="exportar" id="b-exportar" onClick={(e) => abrirF5(false, e.currentTarget)}><Icone n="exportar" />Exportar</button></Cab>;
  if (!cs.length) return <>{topo}<FaixaCel /><Filtros /><NadaNoFiltro /></>;
  const col = colunas({ cs, desde }), meses = [...new Set(cs.map((c) => c.data.slice(0, 7)))], sel = col ? col.sel : null, avisos = textoAvisos(r);
  return <>
    {topo}<FaixaCel /><FaixaInstalar /><Filtros />
    <section className={'painel' + (col && col.n <= 6 ? ' lado' : '')} aria-label="Gasto no período">
      <div className="painel-txt"><p className="rot-gasto">{nada ? 'Você comprou' : 'Você gastou'}</p><p className="gasto" id="gasto">{nada ? plural(todosItens.length, 'item', 'itens') : brl(r.total)}</p><p className="apoio">{plural(cs.length, 'compra', 'compras') + '.' + (nada ? ' Ponha os preços para ver o gasto.' : avisos ? ' ' + avisos : '')}</p></div>
      {col?.el}
    </section>
    {meses.map((k) => {
      const doMes = cs.filter((c) => c.data.startsWith(k)), itens = doMes.flatMap((c) => c.itens);
      return <section key={k} data-mes={k} className="mes">
        <div className={'tit-grupo' + (k === sel ? ' sel-mes' : '')}><h2 tabIndex={-1}>{maiuscula(nomeMes(k))}</h2><span className="subtotal">{textoTotal(itens) + (!tudoSemPreco(itens) && resumo(itens).semPreco ? ', falta preço' : '')}</span></div>
        <div className="grupo">{doMes.map((c) => { const rc = resumo(c.itens), x = { t: 'compra' as const, id: c.id };
          return <button key={c.id} type="button" className="linha-compra" data-k={'compra-' + c.id} aria-current={atual(x)} onClick={abreLinha(x)}>
            <span className="l1"><b>{tituloCompra(S.dados, c)}</b><small>{diaMes(c.data) + ' · ' + origemCompra(S.dados, c) + ' · ' + plural(c.itens.length, 'item', 'itens') + (rc.semPreco && !tudoSemPreco(c.itens) ? ' · ' + rc.semPreco + ' sem preço' : '')}</small></span>
            <span className="val">{(rc.estimados ? '~ ' : '') + textoTotal(c.itens)}</span></button>; })}</div>
      </section>;
    })}
  </>;
}
