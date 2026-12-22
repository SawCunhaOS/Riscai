// F1: price (typed like a till), sold by unit or kilo, quantity or weight, package size, and the item's actions.
import { S, agendarRasc, depois, emit } from '@/app/store';
import { $, sair } from '@/app/navegacao';
import { Topo } from '@/app/FolhaHost';
import type { F1 } from '@/app/folhas';
import { Icone } from '@/shared/ui/Icon';
import { brl, centavos, fmtKg, plural } from '@/shared/lib/format';
import { ehEstimado, textoPorMedida, totalItem } from '@/shared/lib/calc';
import { registros, type Item, type Modo } from '@/shared/lib/model';
import { textoQuanto } from '@/features/receitas/lib/receita';
import { numero, precoDigitado, type UnEmb } from './lib/item';
import { ler, mudarStatus, mudouF1, salvarF1, tirarDaCompra, tirarItem } from './item';

const folha = () => S.folha as F1;

export function ItemFolha(_: { f: F1 }) {
  const f = folha(), r = f.r, kg = r.modo === 'kg', { erros: errosVivos, v } = ler(f);
  const mudou = () => mudouF1(folha());
  const conferir = (k: keyof F1['erros']) => { const x = S.folha; if (x?.tipo !== 'f1') return; x.erros[k] = ler(x).erros[k]; emit(); }; // blur also fires while the sheet closes
  const aoEnter = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); void salvarF1(); } };
  const erro = (k: keyof F1['erros']) => <p className="msg-erro" id={'f1-e-' + k} hidden={!f.erros[k]}>{f.erros[k] ?? ''}</p>;
  const inv = (k: keyof F1['erros']) => (f.erros[k] ? 'true' : undefined);
  const passo = (d: number) => {
    const x = folha(), q = x.r;
    if (q.modo === 'un') q.qtdUn = String(Math.max(1, Math.min(999, Math.round(numero(q.qtdUn) || 0) + d)));
    else { const g = Math.round((numero(q.peso) || 0) * 1000); q.peso = fmtKg.format(Math.max(100, Math.min(99900, g + d * 100)) / 1000).replace(/\./g, ''); q.pesoTocado = true; }
    x.erros.qtd = null; mudou();
  };
  const modo = (m: Modo) => {
    const x = folha(), q = x.r; if (q.modo === m) return;
    x.guardado[q.modo] = [q.preco, q.precoTocado];
    [q.preco, q.precoTocado] = x.guardado[m] ?? (x.orig.modo === m ? [x.orig.preco, false] : [null, false]);
    q.modo = m; x.erros = {}; mudou();
    depois(() => $<HTMLInputElement>('#folha-corpo input[name=f1-modo]:checked')?.focus());
  };
  const est = v.preco != null && ehEstimado(v);
  const t = errosVivos.qtd || errosVivos.preco ? null : totalItem(v);
  const pormed = v.preco && !errosVivos.emb && !kg && v.emb ? textoPorMedida({ ...v, preco: v.preco }) : kg ? '/kg' : '';
  const temDica = est || (!!v.preco && r.precoTocado);
  return <>
    <Topo titulo={f.nome} voltar={f.volta === 'f2' ? 'Voltar ao fechamento' : null}
      extra={<button type="button" className="btn-icone" aria-label="Mudar o nome" onClick={() => { folha().editaNome = true; emit(); depois(() => { const n = $<HTMLInputElement>('#f1-nome'); n?.focus(); n?.select(); }); }}><Icone n="lapis" /></button>} />
    <div className="folha-corpo" id="folha-corpo">
      {f.editaNome && <div className="cp" style={{ marginTop: 4 }}>
        <label htmlFor="f1-nome">Nome</label>
        <input type="text" id="f1-nome" data-erro="nome" aria-describedby="f1-e-nome" autoComplete="off" maxLength={80} value={r.nome} aria-invalid={inv('nome')}
          onBlur={() => conferir('nome')} onKeyDown={aoEnter} onChange={(e) => { const x = folha(); x.r.nome = e.target.value; x.erros.nome = null; mudou(); }} />
        {erro('nome')}
      </div>}
      {f.reaberto && <p className="apoio" id="f1-reaberto">Você parou aqui sem salvar. Os valores são os que você digitou.</p>}
      <div className="cp">
        <label htmlFor="f1-preco" id="f1-l-preco">{kg ? 'Preço do quilo' : v.emb ? 'Preço da embalagem' : 'Preço da unidade'}</label>
        <div className="dinheiro">
          <span aria-hidden="true">R$</span>
          <input type="text" id="f1-preco" data-erro="preco" aria-describedby="f1-e-preco" autoComplete="off" inputMode="numeric" placeholder="0,00" aria-invalid={inv('preco')}
            value={r.preco == null ? '' : centavos(r.preco)} onBlur={() => conferir('preco')} onKeyDown={aoEnter}
            onClick={(e) => { if (!folha().r.precoTocado) e.currentTarget.select(); }}
            onChange={(e) => {
              const ev = e.nativeEvent as InputEvent, x = folha(), el = e.target;
              x.r.preco = precoDigitado(el.value, ev.inputType === 'insertFromPaste', (ev.inputType || '').startsWith('delete'));
              x.r.precoTocado = true; x.erros.preco = null; mudou();
              depois(() => { const n = $<HTMLInputElement>('#f1-preco'); if (n) n.setSelectionRange(n.value.length, n.value.length); });
            }} />
          <span id="f1-pormed">{pormed}</span>
        </div>
        {erro('preco')}
        <div className="dica" id="f1-dica" hidden={!temDica}>
          {est ? <>
            <span>{v.precoConf ? 'O peso ainda é estimado.' : registros(S.dados, f.orig.produtoId).length ? 'Estimado pela última compra.' : 'Preço ainda não confirmado.'}</span>
            <button type="button" className="btn-txt" data-k="certo" onClick={() => { const x = folha(); x.r.precoTocado = true; x.r.pesoTocado = true; S.rasc.f1 = { ctx: x.ctx, r: x.r }; agendarRasc(); x.pergunta = null; emit(); depois(() => $('#f1-salvar')?.focus()); }}>Está certo</button>
          </> : temDica ? <span>Preço confirmado.</span> : null}
        </div>
      </div>
      <fieldset className="cp"><legend>Vendido por</legend>
        <div className="duas">
          <label><input type="radio" name="f1-modo" checked={r.modo === 'un'} onChange={() => modo('un')} />Unidade</label>
          <label><input type="radio" name="f1-modo" checked={r.modo === 'kg'} onChange={() => modo('kg')} />Quilo</label>
        </div>
      </fieldset>
      <div className="cp">
        <label htmlFor="f1-qtd">{kg ? 'Peso' : 'Quantidade'}</label>
        <div className="passo">
          <button type="button" aria-label={kg ? 'Tirar 100 gramas' : 'Tirar uma unidade'} onClick={() => passo(-1)}><Icone n="menos" /></button>
          <div className="com-un">
            <input type="text" id="f1-qtd" data-erro="qtd" aria-describedby="f1-e-qtd" autoComplete="off" inputMode={kg ? 'decimal' : 'numeric'} value={kg ? r.peso : r.qtdUn} aria-invalid={inv('qtd')}
              onBlur={() => conferir('qtd')} onKeyDown={aoEnter}
              onChange={(e) => { const x = folha(); if (x.r.modo === 'kg') { x.r.peso = e.target.value; x.r.pesoTocado = true; } else x.r.qtdUn = e.target.value; x.erros.qtd = null; mudou(); }} />
            <i aria-hidden="true">{kg ? 'kg' : 'un'}</i>
          </div>
          <button type="button" aria-label={kg ? 'Pôr mais 100 gramas' : 'Pôr mais uma unidade'} onClick={() => passo(1)}><Icone n="mais" /></button>
        </div>
        {erro('qtd')}
      </div>
      {!kg && <details className="cp" open={!!(r.embValor || f.abreEmb) || undefined} onToggle={(e) => { folha().abreEmb = e.currentTarget.open; }}>
        <summary>Tamanho da embalagem (opcional)<Icone n="baixo" /></summary>
        <div className="par">
          <input type="text" id="f1-emb" data-erro="emb" aria-describedby="f1-e-emb" autoComplete="off" inputMode="decimal" aria-label="Tamanho da embalagem" placeholder="Ex.: 5" value={r.embValor} aria-invalid={inv('emb')}
            onBlur={() => conferir('emb')} onKeyDown={aoEnter} onChange={(e) => { const x = folha(); x.r.embValor = e.target.value; x.erros.emb = null; mudou(); }} />
          <span className="sel">
            <select aria-label="Medida da embalagem" id="f1-embun" value={r.embUn} onChange={(e) => { folha().r.embUn = e.target.value as UnEmb; mudou(); }}>
              {(['g', 'kg', 'ml', 'L', 'un'] as const).map((u) => <option key={u} value={u}>{u}</option>)}
            </select><Icone n="baixo" />
          </span>
        </div>
        {erro('emb')}
        <p className="apoio" style={{ marginTop: 6 }}>Serve para comparar pacotes de tamanhos diferentes.</p>
      </details>}
      {f.ctx.tipo === 'item' && !!(f.orig as Item).pede?.length && <div className="bloco"><h3>O que a receita pede</h3>
        <ul>{(f.orig as Item).pede!.map((p, k) => <li key={k} className="pedido"><span>{p.nome}<small>{plural(p.porcoes, 'porção', 'porções')}</small></span><strong>{textoQuanto(p.qtd, p.med) || 'sem quantidade'}</strong></li>)}</ul></div>}
      <div className="acoes-item">
        {f.ctx.tipo === 'item'
          ? <>{(f.orig as Item).status === 'nao_encontrado'
            ? <button type="button" className="btn-txt" onClick={() => void mudarStatus('pendente')}>Voltar para A comprar</button>
            : <button type="button" className="btn-txt" onClick={() => void mudarStatus('nao_encontrado')}>Não encontrei</button>}
            <button type="button" className="btn-txt perigo" onClick={() => void tirarItem()}>Tirar da lista</button></>
          : <button type="button" className="btn-txt perigo" onClick={() => void tirarDaCompra()}>Tirar desta compra</button>}
      </div>
    </div>
    <div className="folha-pe" id="folha-pe">
      {f.pergunta === 'salvar' ? <div className="pergunta" role="alert"><b>Salvar o que você mudou?</b>
        <div className="fila"><button type="button" className="btn" onClick={() => { const x = folha(); x.pergunta = null; void salvarF1(false, x.depois); }}>Salvar</button>
          <button type="button" className="btn-2" onClick={() => sair(folha().depois ?? undefined)}>Descartar</button></div></div>
      : f.pergunta ? <div className="pergunta" role="alert"><b>É isso mesmo?</b><span>{f.pergunta}</span>
        <div className="fila"><button type="button" className="btn" onClick={() => { const x = folha(); x.pergunta = null; void salvarF1(true, x.depois); }}>Manter</button>
          <button type="button" className="btn-2" onClick={() => { folha().pergunta = null; emit(); depois(() => { const n = $<HTMLInputElement>('#f1-preco'); n?.focus(); n?.select(); }); }}>Corrigir</button></div></div>
      : <>
        {f.erroSalvar && <p className="msg-erro" role="alert" style={{ margin: '0 0 8px' }}>Não deu para salvar. Tente de novo.</p>}
        <div className="pe-lin">
          <div className="tot-txt"><strong id="f1-total">{t == null ? 'Sem preço' : (est ? '~ ' : '') + brl(t)}</strong><span>Total do item</span></div>
          <button type="button" className="btn" id="f1-salvar" onClick={() => void salvarF1()}>Salvar</button>
        </div>
      </>}
    </div>
  </>;
}
