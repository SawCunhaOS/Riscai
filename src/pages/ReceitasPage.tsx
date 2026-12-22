// Receitas: the recipes kept on this device; each one can become a shopping list.
import { S } from '@/app/store';
import { FaixaCel } from '@/app/Layout';
import { Icone } from '@/shared/ui/Icon';
import { plural } from '@/shared/lib/format';
import { mapaCasa } from '@/features/receitas/lib/casa';
import { receitasDe, resumoReceita } from '@/features/receitas/lib/receita';
import { abrirReceita } from '@/features/receitas/receitas';
import { Cab, abreLinha, atual } from './comum';

const CASA = { t: 'casa' as const, id: 'itens' };
function LinhaEmCasa() {
  const v = [...mapaCasa(S.dados).values()], s = v.filter((x) => x.sempre && !x.acabou).length, c = v.filter((x) => !x.sempre && !x.acabou).length;
  return <div className="grupo rec-grupo casa-grupo"><button type="button" className="linha-compra" data-k="casa" aria-current={atual(CASA)} onClick={abreLinha(CASA)}>
    <span className="l1"><b>Em casa</b><small>{[s && s + ' que sempre tenho', c && plural(c, 'comprado', 'comprados') + ' há pouco'].filter(Boolean).join(' · ') || 'O que você já tem, sem contar estoque'}</small></span><Icone n="dir" /></button></div>;
}

export function ReceitasPage() {
  const rs = receitasDe(S.dados);
  if (!rs.length) return <><Cab titulo="Receitas" /><FaixaCel />
    <div className="vazio-tela"><h2>Da receita para a lista.</h2><p>Guarde os ingredientes e a quantidade de cada um. Quando for fazer, desmarque o que já tem em casa e o resto vai para a lista de compras.</p>
      <div className="fila"><button type="button" className="btn" data-k="rec-nova" onClick={(e) => abrirReceita(null, e.currentTarget)}>Escrever uma receita</button></div></div><LinhaEmCasa /></>;
  return <>
    <Cab titulo="Receitas"><button type="button" className="btn-icone" data-k="rec-nova" onClick={(e) => abrirReceita(null, e.currentTarget)}><Icone n="mais" /><span>Nova receita</span></button></Cab><FaixaCel />
    <div className="grupo rec-grupo">{rs.map((r) => { const x = { t: 'receita' as const, id: r.id };
      return <button key={r.id} type="button" className="linha-compra" data-k={'receita-' + r.id} aria-current={atual(x)} onClick={abreLinha(x)}>
        <span className="l1"><b>{r.nome}</b><small>{resumoReceita(r)}</small></span><Icone n="dir" /></button>; })}</div>
    <LinhaEmCasa />
  </>;
}
