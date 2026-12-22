// A list received by link: name and items (never prices). "Salvar como lista minha" makes a new list here; "Agora não" goes to the app.
import { S, comDesfazer, depois, noExemplo, trocarModo } from '@/app/store';
import { $ } from '@/app/navegacao';
import { buscaDaRota, navegar } from '@/app/rota';
import { fmtNum, plural } from '@/shared/lib/format';
import { textoQtd } from '@/shared/lib/calc';
import { padrao } from '@/shared/lib/model';
import { decodificar } from '@/features/compartilhar/lib/link';
import { salvarRecebida } from '@/features/lista/lib/acoes';
import { linhas } from '@/features/lista/lista';
import { zerarVista } from '@/features/welcome/exemplo';
import { ReceitaRecebidaTela } from '@/features/receitas/ReceitaRecebida';
import { Cab } from './comum';

export function RecebidaPage() {
  if (new URLSearchParams(buscaDaRota()).has('r')) return <ReceitaRecebidaTela />;
  const r = decodificar(new URLSearchParams(buscaDaRota()).get('l'));
  if (!r) return (
    <div className="ajustes">
      <Cab titulo="Lista recebida" />
      <div className="vazio-tela">
        <h2>Este link de lista não abre.</h2>
        <p>Ele pode ter sido cortado ao copiar. Peça para enviarem o link de novo, ou o texto da lista.</p>
        <div className="fila"><button type="button" className="btn" data-k="rec-ir" onClick={() => navegar(['lista'])}>Ir para a minha lista</button></div>
      </div>
    </div>
  );
  const salvar = async () => {
    if (noExemplo()) { trocarModo('proprio'); zerarVista(); }
    linhas.clear();
    if (await comDesfazer('Lista ' + r.nome + ' salva.', (d) => { salvarRecebida(d, r); })) { navegar(['lista']); depois(() => $('#h-comprar')?.focus()); }
  };
  return (
    <div className="ajustes">
      <Cab titulo="Lista recebida" />
      <p className="apoio" style={{ padding: '0 var(--mt)' }}>{r.de ? 'Enviada por ' + r.de + '.' : 'Alguém compartilhou esta lista com você.'} Vai sem preços: o que você marcar fica só aqui.</p>
      <div className="tit-grupo"><h2 id="rec-nome">{r.nome}</h2><span className="subtotal">{plural(r.itens.length, 'item', 'itens')}</span></div>
      <ul className="grupo" aria-labelledby="rec-nome">
        {r.itens.map((i) => <li key={i.nome} className="aj"><span className="l1"><b>{i.nome}</b><small>{i.modo === 'kg' ? fmtNum.format(i.pesoG / 1000) + ' kg' : textoQtd({ ...padrao, qtdUn: i.qtdUn, emb: i.emb })}</small></span></li>)}
      </ul>
      <div className="vazio-tela">
        <div className="fila" style={{ marginTop: 0 }}>
          <button type="button" className="btn" id="rec-salvar" onClick={() => void salvar()}>Salvar como lista minha</button>
          <button type="button" className="btn-2" id="rec-nao" onClick={() => navegar(['lista'])}>Agora não</button>
        </div>
        {S.erroLeitura && <p className="msg-erro">Suas listas não puderam ser lidas. Resolva em Ajustes antes de salvar.</p>}
      </div>
    </div>
  );
}
