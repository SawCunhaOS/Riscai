// "Em casa": what the person always has, what was bought lately and what ran out. "Acabou" sends it to the list.
import { useState } from 'react';
import { S, aplicar, comDesfazer, depois } from '@/app/store';
import { $ } from '@/app/navegacao';
import { Icone } from '@/shared/ui/Icon';
import { chaveDe, limpo, maiuscula } from '@/shared/lib/format';
import { lista, produto, itensDe } from '@/shared/lib/model';
import { TitDet } from '@/pages/Detalhe';
import { DIAS_CASA, acabou, aindaTem, mapaCasa, marcarSempre, textoDias, type LinhaCasa } from './lib/casa';

async function dizerQueAcabou(x: LinhaCasa) {
  const l = lista(S.dados), ja = itensDe(S.dados).some((i) => produto(S.dados, i.produtoId).chave === x.chave);
  await comDesfazer(x.nome + (ja ? ' já está em ' : ' foi para ') + l.nome + '.', (d) => { acabou(d, x.nome, Date.now()); });
}

export function CasaDet() {
  const [novo, setNovo] = useState(''), [erro, setErro] = useState('');
  const todos = [...mapaCasa(S.dados).values()].sort((a, b) => (a.dias ?? 0) - (b.dias ?? 0) || a.nome.localeCompare(b.nome, 'pt-BR'));
  const fora = todos.filter((x) => x.acabou), sempre = todos.filter((x) => x.sempre && !x.acabou), compradas = todos.filter((x) => !x.sempre && !x.acabou);
  const juntar = async () => {
    const nome = maiuscula(limpo(novo) || ' ').trim();
    if (!nome) { setErro('Escreva o que você sempre tem.'); $('#casa-novo')?.focus(); return; }
    if (sempre.some((x) => x.chave === chaveDe(nome))) { setErro(nome + ' já está aqui.'); $('#casa-novo')?.focus(); return; }
    $('#casa-novo')?.focus();
    if (await aplicar((d) => { marcarSempre(d, nome, true); })) setNovo('');
  };
  const linha = (x: LinhaCasa) => <li key={x.chave} className="lin-casa">
    <span className="l1"><b>{x.nome}</b>{x.dias != null && !x.acabou && <small>{textoDias(x.dias)}</small>}</span>
    {x.acabou ? <button type="button" className="btn-2" aria-label={'Já tenho ' + x.nome} onClick={() => void comDesfazer(x.nome + ' está em casa.', (d) => { aindaTem(d, x.nome); })}>Já tenho</button>
      : <button type="button" className="btn-2" aria-label={x.nome + ' acabou'} onClick={() => void dizerQueAcabou(x)}>Acabou</button>}
    {x.sempre && !x.acabou && <button type="button" className="btn-icone" aria-label={'Tirar ' + x.nome + ' de Sempre tenho'} onClick={() => void comDesfazer(x.nome + ' saiu de Sempre tenho.', (d) => { marcarSempre(d, x.nome, false); }).then(() => { depois(() => $('#casa-novo')?.focus({ preventScroll: true })); })}><Icone n="x" /></button>}
  </li>;
  return <>
    <TitDet t="Em casa" />
    <p className="apoio">{'Toque em Acabou e o item vai para ' + lista(S.dados).nome + '.'}</p>
    {fora.length > 0 && <section className="sec"><h2>Acabou</h2><p className="apoio">Sai daqui quando você comprar de novo.</p><ul>{fora.map(linha)}</ul></section>}
    <section className="sec"><h2>Sempre tenho</h2><p className="apoio">Já aparece desmarcado nas receitas.</p>
      {sempre.length > 0 && <ul>{sempre.map(linha)}</ul>}
      <div className="casa-novo"><input type="text" id="casa-novo" aria-label="O que você sempre tem em casa" placeholder="Ex.: Sal" value={novo} maxLength={80} autoComplete="off" autoCapitalize="sentences" enterKeyHint="done" aria-invalid={erro ? 'true' : undefined} aria-describedby="casa-erro"
        onChange={(e) => { setNovo(e.target.value); setErro(''); }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); void juntar(); } }} />
        <button type="button" className="btn" id="casa-add" onPointerDown={(e) => e.preventDefault()} onClick={() => void juntar()}>Adicionar</button></div>
      <p className="msg-erro" id="casa-erro" role="alert" hidden={!erro}>{erro}</p></section>
    <section className="sec"><h2>Comprado há pouco</h2>
      {compradas.length ? <ul>{compradas.map(linha)}</ul> : <p className="apoio">{'Aqui aparece o que você comprou nos últimos ' + DIAS_CASA + ' dias.'}</p>}</section>
  </>;
}
