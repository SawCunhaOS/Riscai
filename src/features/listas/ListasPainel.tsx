// F3, the lists: switch, create, rename, delete (with Undo). A sheet on phone and tablet, the side column on a computer.
import { S, aplicar, comDesfazer, depois, emit } from '@/app/store';
import { semPerder, tentarFechar } from '@/app/navegacao';
import { navegar } from '@/app/rota';
import { Icone } from '@/shared/ui/Icon';
import { chaveDe, limpo, uid } from '@/shared/lib/format';
import { itensDe, lista, type Lista } from '@/shared/lib/model';
import { assentar, limparListasUI, linhas, trocarLista } from '@/features/lista/lista';
import { guardarRolagem, restaurarRolagem, $ } from '@/app/navegacao';

const focar = (raiz: string, k: string) => depois(() => { const n = $<HTMLInputElement>(`${raiz} [data-k="${k}"]`); if (n) { n.focus(); n.select?.(); } });

function validar(nome: string, id?: string) {
  nome = limpo(nome);
  S.listasUI.erro = !nome ? 'Dê um nome para a lista.' : S.dados.listas.some((l) => l.id !== id && chaveDe(l.nome) === chaveDe(nome)) ? 'Já existe uma lista com esse nome.' : '';
  if (S.listasUI.erro) { emit(); return null; }
  return nome;
}
function criar(bruto: string) {
  const nome = validar(bruto); if (!nome) return;
  const id = uid(); assentar(false); guardarRolagem();
  semPerder(() => {
    void aplicar((d) => { d.listas.push({ id, nome, ultimoMercadoId: null, compraAberta: null }); d.listaAtivaId = id; }).then((ok) => {
      if (!ok) return;
      limparListasUI(); linhas.clear(); navegar(['lista']); emit(); depois(() => { restaurarRolagem(); $('#novo')?.focus(); });
    });
  });
}
function excluir(l: Lista) {
  limparListasUI(); assentar(false);
  semPerder(() => {
    linhas.clear();
    void comDesfazer('Lista ' + l.nome + ' excluída.', (d) => {
      d.listas = d.listas.filter((x) => x.id !== l.id); d.itens = d.itens.filter((i) => i.listaId !== l.id);
      if (!d.listas.length) d.listas.push({ id: uid(), nome: 'Minha lista', ultimoMercadoId: null, compraAberta: null });
      if (!d.listas.some((x) => x.id === d.listaAtivaId)) d.listaAtivaId = d.listas[0].id;
    }, { depois: () => { linhas.clear(); emit(); } }).then(() => depois(restaurarRolagem));
  });
}

export function ListasPainel({ lateral = false }: { lateral?: boolean }) {
  const u = S.listasUI, raiz = lateral ? '#lat-listas' : '#folha-corpo', pre = lateral ? 'lat-listas' : 'folha-corpo';
  const campo = (k: string, valor: string, salvar: (v: string) => void) => {
    const cancelar = () => { limparListasUI(); emit(); };
    const id = pre + k;
    return <>
      <label htmlFor={id} className="apoio">Nome da lista</label>
      <input type="text" id={id} data-k={k} value={u.texto ?? valor} maxLength={40} autoComplete="off" aria-invalid={u.erro ? 'true' : undefined} aria-describedby={u.erro ? id + 'e' : undefined}
        onChange={(e) => { S.listasUI.texto = e.target.value; emit(); }}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); salvar(e.currentTarget.value); } if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); cancelar(); } }} />
      {u.erro && <p className="msg-erro" id={id + 'e'} role="alert">{u.erro}</p>}
      <div className="fila"><button type="button" className="btn" onClick={() => salvar(u.texto ?? valor)}>{k === 'criar' ? 'Criar lista' : 'Salvar'}</button><button type="button" className="btn-txt" onClick={cancelar}>Cancelar</button></div>
    </>;
  };
  const atualId = lista(S.dados).id;
  return <>
    {lateral && <h2>Suas listas</h2>}
    <ul>
      {S.dados.listas.map((l) => {
        const its = itensDe(S.dados, l.id), falta = its.filter((i) => i.status !== 'carrinho').length, car = its.length - falta, atual = l.id === atualId;
        const partes = [atual && !lateral && 'atual', !its.length ? 'vazia' : falta && falta + ' a comprar', car && car + ' no carrinho'].filter((x): x is string => !!x);
        return (
          <li key={l.id}>
            <div className="item-lista" data-atual={atual || undefined}>
              <button type="button" className="abre" aria-current={atual ? 'true' : undefined} data-k={'l' + l.id} onClick={() => { if (atual && S.folha) tentarFechar(); else trocarLista(l.id); }}>
                <b>{l.nome}</b>
                <small>{partes.map((t, i) => <span key={i} style={{ display: 'inline-block', whiteSpace: 'nowrap', marginRight: 4 }}>{t + (!lateral && i < partes.length - 1 ? ' ·' : '')}</span>)}</small>
              </button>
              <button type="button" className="btn-icone" aria-label={'Opções de ' + l.nome} aria-expanded={u.opcoes === l.id} data-k={'o' + l.id}
                onClick={() => { S.listasUI.renomear = null; S.listasUI.erro = ''; S.listasUI.criando = false; S.listasUI.texto = null; S.listasUI.opcoes = u.opcoes === l.id ? null : l.id; emit(); }}><Icone n="opcoes" /></button>
            </div>
            {u.opcoes === l.id && <div className="sub-lista">
              {u.renomear === l.id
                ? campo('nome', l.nome, (v) => { const n = validar(v, l.id); if (n) void aplicar((d) => { d.listas.find((x) => x.id === l.id)!.nome = n; }).then((ok) => { if (ok) { limparListasUI(); emit(); focar(raiz, 'o' + l.id); } }); })
                : <div className="fila"><button type="button" className="btn-txt" onClick={() => { S.listasUI.renomear = l.id; S.listasUI.texto = null; emit(); focar(raiz, 'nome'); }}>Renomear</button><button type="button" className="btn-txt perigo" onClick={() => excluir(l)}>Excluir</button></div>}
            </div>}
          </li>);
      })}
    </ul>
    {u.criando
      ? <div className="sub-lista">{campo('criar', '', criar)}</div>
      : <button type="button" className="nova-lista" data-k="nova" onClick={() => { limparListasUI(); S.listasUI.criando = true; emit(); focar(raiz, 'criar'); }}><Icone n="mais" />Nova lista</button>}
  </>;
}
