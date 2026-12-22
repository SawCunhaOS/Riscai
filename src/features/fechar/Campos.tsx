// Market picker and purchase date, shared by closing, one-off purchases and correcting a purchase.
import { S, depois, emit } from '@/app/store';
import { $ } from '@/app/navegacao';
import { Icone } from '@/shared/ui/Icon';
import { hoje, validarData } from '@/shared/lib/format';
import { comprasOrd, nomeMercado } from '@/shared/lib/model';

export interface EscolhaEditavel { mercadoId: string | null; novo: string | null; aberto?: boolean; data: string; erroData?: string }

/** Markets used most recently first, then the others. */
const usados = () => { const v: string[] = []; comprasOrd(S.dados).forEach((c) => { if (c.mercadoId && !v.includes(c.mercadoId)) v.push(c.mercadoId); }); S.dados.mercados.forEach((m) => { if (!v.includes(m.id)) v.push(m.id); }); return v; };

/** `s` is read on every use: the form object lives in the app state, not in React. */
export function SeletorMercado({ s, prefixo, mudou = emit }: { s: () => EscolhaEditavel; prefixo: string; mudou?: () => void }) {
  const e = s(), nome = e.novo != null ? 'Outro mercado' : nomeMercado(S.dados, e.mercadoId);
  const escolher = (id: string | null) => { const x = s(); x.mercadoId = id; x.novo = null; x.aberto = false; mudou(); depois(() => $(`[data-k="${prefixo}-m"]`)?.focus()); };
  const op = (id: string | null, t: string) => { const sel = e.novo == null && e.mercadoId === id; return <button key={id ?? '-'} type="button" aria-pressed={sel} onClick={() => escolher(id)}>{t}{sel && <Icone n="ok" />}</button>; };
  return (
    <div className="cp">
      <span className="rot" id={prefixo + '-lm'}>Mercado</span>
      <button type="button" className={'escolha' + (e.aberto ? ' aberto' : '')} aria-expanded={!!e.aberto} aria-label={'Mercado: ' + nome} data-k={prefixo + '-m'} id={prefixo + '-mercado'}
        onClick={() => { const x = s(); x.aberto = !x.aberto; emit(); }}><span>{nome}</span><Icone n="baixo" /></button>
      {e.aberto && <div className="opcs">
        {usados().map((id) => op(id, nomeMercado(S.dados, id)))}{op(null, 'Sem mercado')}
        <button type="button" onClick={() => { const x = s(); x.novo = ''; x.aberto = false; mudou(); depois(() => $('#' + prefixo + '-novo')?.focus()); }}>Outro mercado</button>
      </div>}
      {e.novo != null && <div style={{ marginTop: 8 }}>
        <label htmlFor={prefixo + '-novo'} className="apoio">Nome do mercado</label>
        <input type="text" id={prefixo + '-novo'} data-k={prefixo + '-n'} value={e.novo} maxLength={60} autoComplete="off" onChange={(ev) => { s().novo = ev.target.value; mudou(); }} />
      </div>}
    </div>
  );
}

export function CampoData({ s, id, mudou = emit }: { s: () => EscolhaEditavel; id: string; mudou?: () => void }) {
  const e = s();
  return (
    <div className="cp">
      <label htmlFor={id}>Data da compra</label>
      <input type="date" id={id} value={e.data} max={hoje()} data-k={id} aria-describedby={id + '-e'} aria-invalid={e.erroData ? 'true' : undefined}
        onChange={(ev) => { const x = s(); x.data = ev.target.value; x.erroData = x.erroData ? validarData(x.data) : x.erroData; mudou(); }}
        onBlur={() => { const x = s(); x.erroData = validarData(x.data); emit(); }} />
      <p className="msg-erro" id={id + '-e'} hidden={!e.erroData}>{e.erroData ?? ''}</p>
    </div>
  );
}
