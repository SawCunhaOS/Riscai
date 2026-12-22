// Avulsas: buying one thing without a list (bread, ice). Market optional; it counts in Compras and Preços.
import { S, comDesfazer, depois, emit } from '@/app/store';
import { $ } from '@/app/navegacao';
import { FaixaCel } from '@/app/Layout';
import { centavos, diaMes, hoje, limpo, maiuscula, nomeMes, plural, uid, validarData } from '@/shared/lib/format';
import { textoTotal } from '@/shared/lib/calc';
import { comprasOrd, nomeMercado, tituloCompra } from '@/shared/lib/model';
import { registrarAvulsa } from '@/features/lista/lib/acoes';
import { CampoData, SeletorMercado, type EscolhaEditavel } from '@/features/fechar/Campos';
import { avisoPouco, poucoDemais, precoDigitado } from '@/features/item/lib/item';
import { mercadoHabitual } from '@/features/welcome/lib/perfil';
import { Cab, abreLinha, atual } from './comum';

interface FormAvulsa extends EscolhaEditavel { nome: string; preco: number | null; mais: boolean; erro: string; manter?: number | null }
const nova = (): FormAvulsa => ({ nome: '', preco: null, data: hoje(), mercadoId: null, novo: null, aberto: false, mais: false, erro: '' });
/* made on first use (after the data is read): with no market used yet, the usual one from the profile */
let form: FormAvulsa | null = null;
const av = () => form ??= { ...nova(), mercadoId: mercadoHabitual(S.dados) };

async function registrar() {
  const a = av(), nome = limpo(a.nome); a.erroData = validarData(a.data);
  a.erro = !nome ? 'Escreva o que comprou.' : a.preco === 0 ? 'Use um preço maior que zero ou deixe em branco.' : '';
  if (!a.erro && a.preco != null && poucoDemais(a.preco) && a.manter !== a.preco) { a.manter = a.preco; a.erro = avisoPouco(a.preco) + ' Se for isso mesmo, toque em Registrar de novo.'; }
  if (a.erro || a.erroData) { if (a.erroData) a.mais = true; emit(); depois(() => $(a.erro ? (nome ? '#av-preco' : '#av-nome') : '#av-data')?.focus()); return; }
  const cid = uid(), dados = { nome, preco: a.preco, data: a.data, mercadoId: a.mercadoId, novo: a.novo };
  let usado: string | null = null;
  $('#av-nome')?.focus(); // before saving: iOS only opens the keyboard inside the tap
  if (!await comDesfazer(nome + ' registrado.', (d) => { usado = registrarAvulsa(d, dados, cid, Date.now()); }, { calado: true })) { a.erro = 'Não deu para salvar. Tente de novo.'; emit(); return; }
  /* date and market stay for the next one: two things from the bakery are not chosen twice */
  form = { ...nova(), data: dados.data, mercadoId: usado }; emit();
}

function Formulario() {
  const a = av(), aoEnter = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); void registrar(); } };
  const onde = (a.data === hoje() ? 'Hoje' : a.data ? diaMes(a.data) : 'Sem data') + ' · ' + (a.novo != null ? limpo(a.novo) || 'Outro mercado' : nomeMercado(S.dados, a.mercadoId));
  return (
    <section className="form-av" aria-label="Registrar compra avulsa">
      <div className="av-lin">
        <div className="av-n"><label htmlFor="av-nome">O que comprou</label>
          <input type="text" id="av-nome" data-k="av-nome" value={a.nome} maxLength={80} autoComplete="off" autoCapitalize="sentences" enterKeyHint="done" aria-invalid={a.erro && !limpo(a.nome) ? 'true' : undefined} aria-describedby="av-erro"
            onChange={(e) => { av().nome = e.target.value; emit(); }} onKeyDown={aoEnter} /></div>
        <div className="av-p"><label htmlFor="av-preco">Preço</label>
          <input type="text" id="av-preco" data-k="av-preco" inputMode="numeric" placeholder="0,00" autoComplete="off" value={a.preco == null ? '' : centavos(a.preco)} aria-describedby="av-erro" onKeyDown={aoEnter}
            onChange={(e) => { const ev = e.nativeEvent as InputEvent; av().erro = ''; av().preco = precoDigitado(e.target.value, false, (ev.inputType || '').startsWith('delete')); emit(); depois(() => { const n = $<HTMLInputElement>('#av-preco'); if (n) n.setSelectionRange(n.value.length, n.value.length); }); }} /></div>
        <button type="button" className="btn" id="av-ok" data-k="av-ok" onClick={() => void registrar()}>Registrar</button>
      </div>
      <p className="msg-erro" id="av-erro" role="alert" hidden={!a.erro}>{a.erro}</p>
      <button type="button" className="av-onde" data-k="av-mais" id="av-mais" aria-expanded={a.mais} aria-label={onde + '. ' + (a.mais ? 'Pronto' : 'Mudar data ou mercado')} onClick={() => { av().mais = !av().mais; emit(); }}>
        <span>{onde}</span><u>{a.mais ? 'Pronto' : 'Mudar'}</u></button>
      {a.mais && <div className="av-mais"><SeletorMercado s={av} prefixo="av" /><CampoData s={av} id="av-data" /></div>}
    </section>
  );
}

export function AvulsasPage() {
  const cs = comprasOrd(S.dados).filter((c) => c.avulsa), mes = hoje().slice(0, 7), doMes = cs.filter((c) => c.data.startsWith(mes)), n = doMes.length;
  return <>
    <Cab titulo="Avulsas" /><FaixaCel /><Formulario />
    {!cs.length ? <div className="vazio-tela"><h2>Comprou sem lista?</h2><p>Registre aqui o pão, o gelo, o que faltou. Entra no seu gasto e na comparação de preços.</p></div> : <>
      <section className="painel av-total" aria-label="Gasto avulso neste mês">
        <p className="rot-gasto">Avulsas neste mês</p><p className="gasto" id="gasto-av">{textoTotal(doMes.flatMap((c) => c.itens))}</p>
        <p className="apoio">{(n ? plural(n, 'compra', 'compras') : 'Nenhuma compra') + '. Já entra no total de Compras.'}</p>
      </section>
      {[...new Set(cs.map((c) => c.data.slice(0, 7)))].map((k) => {
        const v = cs.filter((c) => c.data.startsWith(k));
        return <section key={k} className="mes">
          <div className="tit-grupo"><h2>{maiuscula(nomeMes(k))}</h2><span className="subtotal">{textoTotal(v.flatMap((c) => c.itens))}</span></div>
          <div className="grupo">{v.map((c) => { const x = { t: 'compra' as const, id: c.id };
            return <button key={c.id} type="button" className="linha-compra" data-k={'compra-' + c.id} aria-current={atual(x)} onClick={abreLinha(x)}>
              <span className="l1"><b>{tituloCompra(S.dados, c)}</b><small>{diaMes(c.data) + ' · ' + nomeMercado(S.dados, c.mercadoId)}</small></span>
              <span className="val">{textoTotal(c.itens)}</span></button>; })}</div>
        </section>;
      })}
    </>}
  </>;
}
