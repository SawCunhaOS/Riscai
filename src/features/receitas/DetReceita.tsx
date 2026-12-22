// A recipe: servings, ingredients to tick (what is missing at home goes to a list), method, edit, share, delete.
import { useState } from 'react';
import { S, comDesfazer, depois } from '@/app/store';
import { $, abrir } from '@/app/navegacao';
import { navegar, pilha, semFolhas } from '@/app/rota';
import { Icone } from '@/shared/ui/Icon';
import { chaveDe, plural } from '@/shared/lib/format';
import { lista, type Ingrediente } from '@/shared/lib/model';
import { linhas } from '@/features/lista/lista';
import { TitDet } from '@/pages/Detalhe';
import { jaTem, mapaCasa, marcarSempre, textoCasa } from './lib/casa';
import { escalar, levarParaLista, receita, textoQuanto } from './lib/receita';
import { abrirReceita } from './receitas';
import { Porcoes } from './ReceitaFolha';

const NOVA = 'nova';

export function DetReceita({ id }: { id: string }) {
  const r = receita(S.dados, id), [porcoes, setPorcoes] = useState<number | null>(null), [mudou, setMudou] = useState<Record<string, boolean>>({}), [destino, setDestino] = useState<string | null>(null), [exc, setExc] = useState(false);
  if (!r) return null;
  const n = porcoes ?? r.porcoes, casa = mapaCasa(S.dados), sit = (i: Ingrediente) => casa.get(chaveDe(i.nome)), vai = (i: Ingrediente) => mudou[i.id] ?? !jaTem(sit(i)), vao = r.ingredientes.filter(vai), alvo = destino === NOVA || S.dados.listas.some((l) => l.id === destino) ? destino! : lista(S.dados).id;
  const levar = async () => {
    let res = { listaId: '', novos: 0, ja: 0 };
    const velha = semFolhas(pilha()), nomeL = alvo === NOVA ? r.nome : S.dados.listas.find((l) => l.id === alvo)!.nome;
    linhas.clear();
    const cfg = { porcoes: n, ids: new Set(vao.map((i) => i.id)), listaId: alvo === NOVA ? null : alvo }, previa = levarParaLista(structuredClone(S.dados), r, cfg);
    const msg = (previa.novos ? plural(previa.novos, 'item foi', 'itens foram') + ' para ' + nomeL : 'Nada novo em ' + nomeL) + (previa.ja ? ', ' + previa.ja + ' já ' + (previa.ja > 1 ? 'estavam' : 'estava') + ' lá.' : '.');
    if (await comDesfazer(msg, (d) => { res = levarParaLista(d, r, cfg); }, { depois: () => { linhas.clear(); navegar(velha); } }) && res.listaId) { navegar(['lista']); depois(() => $('#h-comprar')?.focus()); }
  };
  const excluir = () => {
    const velha = semFolhas(pilha());
    void comDesfazer('Receita excluída.', (d) => { d.receitas = d.receitas?.filter((x) => x.id !== id); }, { depois: () => navegar(velha) }).then((ok) => { if (ok) { navegar(['lista', 'receitas']); depois(() => $('#toast-acao')?.focus()); } });
  };
  return <>
    <TitDet t={r.nome} />
    <div className="acoes-rec">
      <button type="button" className="btn-txt" data-k="rec-ed" onClick={(e) => abrirReceita(id, e.currentTarget)}>Editar</button>
      <button type="button" className="btn-txt" data-k="rec-comp" onClick={(e) => abrir({ tipo: 'f4', receitaId: id }, e.currentTarget)}>Compartilhar</button>
    </div>
    <Porcoes id="det-porc" n={n} mudar={setPorcoes} />
    {n !== r.porcoes && <p className="apoio rende">{'A receita rende ' + plural(r.porcoes, 'porção', 'porções') + '. As quantidades foram ajustadas.'}</p>}
    <section className="sec"><h2>Ingredientes</h2>
      <p className="apoio">Desmarque o que você já tem em casa.</p>
      <ul className="tem">{r.ingredientes.map((i) => <li key={i.id}><label className="fica">
        <input type="checkbox" checked={vai(i)} onChange={() => { setMudou({ ...mudou, [i.id]: !vai(i) }); }} />
        <span className="ing-n"><span>{i.nome}</span>{sit(i) && <small>{textoCasa(sit(i))}</small>}</span><span className="st">{textoQuanto(escalar(i.qtd, r.porcoes, n), i.med)}</span></label>
        {!vai(i) && !sit(i)?.sempre && <button type="button" className="btn-txt sempre" aria-label={'Sempre tenho ' + i.nome + ' em casa'} onClick={() => void comDesfazer(i.nome + ' vai começar desmarcado nas receitas.', (d) => { marcarSempre(d, i.nome, true); })}>Sempre tenho</button>}</li>)}</ul>
    </section>
    <div className="levar">
      <span className="sel"><select aria-label="Levar para qual lista" id="det-lista" value={alvo} onChange={(e) => setDestino(e.target.value)}>
        {S.dados.listas.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}<option value={NOVA}>Nova lista com o nome da receita</option></select><Icone n="baixo" /></span>
      <button type="button" className="btn" id="det-levar" aria-disabled={!vao.length} onClick={() => { if (vao.length) void levar(); }}>{vao.length ? 'Pôr ' + plural(vao.length, 'item', 'itens') + ' na lista' : 'Marque o que falta'}</button>
    </div>
    {r.preparo && <section className="sec"><h2>Modo de preparo</h2><p className="preparo">{r.preparo}</p></section>}
    <div className="sec">
      {exc ? <div className="bloco"><p><strong>Excluir esta receita?</strong> O que já foi para as listas continua nelas.</p>
        <div className="fila" style={{ marginTop: 8 }}><button type="button" className="btn-2 perigo" data-k="rec-exc-sim" onClick={excluir}>Excluir receita</button><button type="button" className="btn-txt" onClick={() => { setExc(false); }}>Manter</button></div></div>
        : <button type="button" className="btn-txt perigo" data-k="rec-exc" onClick={() => { setExc(true); setTimeout(() => { const b = $('[data-k=rec-exc-sim]'); b?.scrollIntoView({ block: 'nearest' }); b?.focus(); }); }}>Excluir receita</button>}
    </div>
  </>;
}
