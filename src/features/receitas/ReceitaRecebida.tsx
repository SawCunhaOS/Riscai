// A recipe received by link: read it, and keep a copy here.
import { S, comDesfazer, noExemplo, trocarModo } from '@/app/store';
import { buscaDaRota, navegar } from '@/app/rota';
import { plural, uid } from '@/shared/lib/format';
import { nomeLivre } from '@/features/compartilhar/lib/link';
import { zerarVista } from '@/features/welcome/exemplo';
import { Cab } from '@/pages/comum';
import { decodificarReceita, salvarReceita, textoQuanto } from './lib/receita';

export function ReceitaRecebidaTela() {
  const x = decodificarReceita(new URLSearchParams(buscaDaRota()).get('r'));
  if (!x) return <div className="ajustes"><Cab titulo="Receita recebida" /><div className="vazio-tela"><h2>Este link de receita não abre.</h2><p>Ele pode ter sido cortado ao copiar. Peça para enviarem o link de novo, ou o texto da receita.</p>
    <div className="fila"><button type="button" className="btn" onClick={() => navegar(['lista', 'receitas'])}>Ir para as minhas receitas</button></div></div></div>;
  const r = x.receita;
  const salvar = async () => {
    if (noExemplo() && !import.meta.env.VITE_PROTOTIPO) { trocarModo('proprio'); zerarVista(); }
    const id = uid();
    if (await comDesfazer('Receita ' + r.nome + ' salva.', (d) => { salvarReceita(d, { ...r, id, nome: nomeLivre(r.nome, (d.receitas ?? []).map((y) => y.nome)) }); })) navegar(['lista', 'receitas', 'receita-' + id]);
  };
  return (
    <div className="ajustes">
      <Cab titulo="Receita recebida" />
      <p className="apoio" style={{ padding: '0 var(--mt)' }}>{x.de ? 'Enviada por ' + x.de + '.' : 'Alguém compartilhou esta receita com você.'} Salve para pôr os ingredientes na sua lista.</p>
      <div className="tit-grupo"><h2 id="rr-nome">{r.nome}</h2><span className="subtotal">{plural(r.porcoes, 'porção', 'porções')}</span></div>
      <ul className="grupo" aria-labelledby="rr-nome">{r.ingredientes.map((i) => <li key={i.id} className="aj"><span className="l1"><b>{i.nome}</b></span><span className="qt">{textoQuanto(i.qtd, i.med)}</span></li>)}</ul>
      {r.preparo && <><div className="tit-grupo"><h2>Modo de preparo</h2></div><div className="grupo"><p className="preparo dentro">{r.preparo}</p></div></>}
      <div className="vazio-tela"><div className="fila" style={{ marginTop: 0 }}>
        <button type="button" className="btn" id="rr-salvar" onClick={() => void salvar()}>Salvar nas minhas receitas</button>
        <button type="button" className="btn-2" onClick={() => navegar(['lista'])}>Agora não</button></div>
        {S.erroLeitura && <p className="msg-erro">Seus dados não puderam ser lidos. Resolva em Ajustes antes de salvar.</p>}</div>
    </div>
  );
}
