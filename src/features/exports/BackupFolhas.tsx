// Backup, restore (with the numbers of both sides before replacing) and "Apagar tudo". Both replace everything and offer Undo.
import { useRef, useState } from 'react';
import { S, avisar, depois, emit, porPrefs, trocarTudo } from '@/app/store';
import { $, abrir, fechar, focarTela, tentarFechar } from '@/app/navegacao';
import { Topo } from '@/app/FolhaHost';
import type { Apagar, F6 } from '@/app/folhas';
import { Icone } from '@/shared/ui/Icon';
import { dataHora, dataLonga, hoje, plural } from '@/shared/lib/format';
import { novoEstado, recentes, temDados, type Dados } from '@/shared/lib/model';
import { MOTIVOS, lerBackup, textoBackup, type Motivo } from './lib/backup';
import { baixar } from './lib/files';
import { BlocoCopia } from './BlocoCopia';
import { zerarVista } from '@/features/welcome/exemplo';

/** Unreadable data is downloaded exactly as saved, so nothing is lost while the person decides. */
const conteudoBackup = () => S.erroLeitura ? S.textos.proprio ?? '' : textoBackup(S.dados);
/** True when the download started; the date of the last backup is kept on this device. */
export function baixarBackup() {
  const bruto = S.erroLeitura;
  if (!baixar('riscai-' + (bruto ? 'conteudo-' : 'backup-') + hoje() + (bruto ? '.txt' : '.json'), conteudoBackup(), bruto ? 'text/plain' : 'application/json')) return false;
  if (!bruto) porPrefs({ ultimoBackup: new Date().toISOString() });
  return true;
}
export function backupDosAjustes(origem: HTMLElement) {
  if (baixarBackup()) { emit(); avisar('Download iniciado. Guarde o arquivo num lugar seguro.'); }
  else abrir({ tipo: 'conteudo' }, origem);
}

/** A download from inside a sheet: the message, or the content to copy. */
function BaixarAqui({ rotulo, id }: { rotulo: string; id: string }) {
  const [msg, setMsg] = useState(''), [copia, setCopia] = useState(false);
  return <>
    <button type="button" className="btn-2" id={id} onClick={() => { if (baixarBackup()) setMsg('Download iniciado.'); else setCopia(true); }}>{rotulo}</button>
    <p className="apoio" role="status">{msg}</p>
    <div>{copia && <BlocoCopia texto={conteudoBackup()} rotulo="Conteúdo do backup" />}</div>
  </>;
}

export function ConteudoFolha() {
  return <><Topo titulo={S.erroLeitura ? 'O que está salvo' : 'Baixar backup'} /><div className="folha-corpo" id="folha-corpo"><BlocoCopia texto={conteudoBackup()} rotulo="Conteúdo do backup" /></div><div className="folha-pe" id="folha-pe" /></>;
}

/** Saves with the sheet still open; closes only when it worked. */
async function fecharCom(fazer: () => Promise<boolean>, f: F6 | Apagar) {
  if (!await fazer()) { f.falhou = true; emit(); depois(() => $('#folha-pe button')?.focus()); return; }
  const t = S.toast; fechar(null, false); S.toast = t; emit(); depois(() => focarTela());
}
const aoTrocar = () => { zerarVista(); depois(() => { const r = $('#rolagem'); if (r) r.scrollTop = 0; }); };

export function RestaurarFolha(_: { f: F6 }) {
  const f = S.folha as F6, arq = useRef<HTMLInputElement>(null);
  const conferir = (texto: string, motivo?: Motivo) => {
    const r = motivo ? { ok: false as const, motivo } : lerBackup(texto), x = S.folha as F6;
    x.erro = r.ok ? '' : MOTIVOS[r.motivo]; x.bk = r.ok ? r : null; x.falhou = false; emit();
    depois(() => { const c = $('#folha-corpo'); if (c) c.scrollTop = 0; $(r.ok ? '#f6-h' : '#f6-arq')?.focus(); });
  };
  if (!f.bk) return <>
    <Topo titulo="Restaurar backup" />
    <div className="folha-corpo" id="folha-corpo">
      <p>O backup substitui tudo o que está neste aparelho. Antes de trocar, você confere os números.</p>
      <input ref={arq} type="file" className="oculto" id="f6-file" tabIndex={-1} aria-hidden="true" accept=".json,.txt,application/json,text/plain"
        onChange={(e) => { const a = e.target.files?.[0]; e.target.value = ''; if (!a) return; if (a.size > 5e6) { conferir('', 'grande'); return; } a.text().catch(() => '').then((t) => { if (S.folha === f) conferir(t); }).catch(() => undefined); }} />
      {f.erro && <p className="msg-erro" role="alert" id="f6-erro">{f.erro + ' Seus dados não mudaram.'}</p>}
      <div className="envio"><button type="button" className="btn" id="f6-arq" onClick={() => arq.current?.click()}>{f.erro ? 'Escolher outro arquivo' : 'Escolher arquivo'}</button></div>
      <details className="cp" open={!!f.cola || undefined}>
        <summary>Colar o conteúdo<Icone n="baixo" /></summary>
        <textarea className="previa cola" id="f6-cola" rows={5} aria-label="Conteúdo do backup" placeholder="Cole aqui o texto do backup" value={f.cola} onChange={(e) => { (S.folha as F6).cola = e.target.value; emit(); }} />
        <div className="envio"><button type="button" className="btn-2" id="f6-conferir" onClick={() => conferir((S.folha as F6).cola)}>Conferir</button></div>
      </details>
    </div>
    <div className="folha-pe" id="folha-pe" />
  </>;
  const b = f.bk.dados, tem = temDados(S.dados) && !S.erroLeitura, fora = tem ? S.dados.compras.filter((c) => !b.compras.some((x) => x.id === c.id)).length : 0;
  const ult = (d: Dados) => { const x = [...d.compras].sort(recentes)[0]; return x ? dataLonga(x.data) : 'nenhuma'; };
  const linhas: [string, (d: Dados) => string | number][] = [['Listas', (d) => d.listas.length], ['Itens nas listas', (d) => d.itens.length], ['Compras', (d) => d.compras.length], ['Última compra', ult]];
  const cel = (t: string, v: string | number) => <td><small aria-hidden="true">{t}</small>{String(v)}</td>;
  return <>
    <Topo titulo="Restaurar backup" />
    <div className="folha-corpo" id="folha-corpo">
      <h3 id="f6-h" tabIndex={-1}>{'Backup de ' + dataHora(f.bk.criadoEm)}</h3>
      <table className={'compara' + (tem ? '' : ' so')}>
        <thead><tr><td />{<th scope="col">No backup</th>}{tem && <th scope="col">Neste aparelho</th>}</tr></thead>
        <tbody>{linhas.map(([t, v], i) => <tr key={t} className={i === 3 ? 'txt' : undefined}><th scope="row">{t}</th>{cel('No backup', v(b))}{tem && cel('Neste aparelho', v(S.dados))}</tr>)}</tbody>
      </table>
      {fora > 0 && <p className="aviso-bk">{plural(fora, 'compra deste aparelho não está', 'compras deste aparelho não estão') + ' neste backup.'}</p>}
      {S.erroLeitura && <p className="aviso-bk">O que está salvo hoje não pôde ser lido e será substituído.</p>}
      {!S.cofreOk && <p className="aviso-bk">Este aparelho não está deixando salvar: a restauração vale só até fechar o app.</p>}
      {(tem || S.erroLeitura) && <div className="envio"><BaixarAqui id="f6-atual" rotulo={S.erroLeitura ? 'Baixar o que está salvo hoje' : 'Baixar backup do atual'} /></div>}
    </div>
    <div className="folha-pe" id="folha-pe">
      {f.falhou && <p className="msg-erro" role="alert" style={{ margin: '0 0 8px' }}>Não deu para salvar. Seus dados não mudaram.</p>}
      <div className="fila">
        <button type="button" className={tem ? 'btn risco-alto' : 'btn'} id="f6-ok" onClick={() => { const novo = structuredClone(b); void fecharCom(() => trocarTudo(novo, 'Backup restaurado. Dá para desfazer até a próxima mudança.', aoTrocar), f); }}>
          {f.falhou ? 'Tentar de novo' : tem ? 'Substituir meus dados' : 'Restaurar'}</button>
        <button type="button" className="btn-2" onClick={() => tentarFechar()}>Cancelar</button>
      </div>
    </div>
  </>;
}

export function ApagarFolha(_: { f: Apagar }) {
  const f = S.folha as Apagar, d = S.dados, n = d.compras.flatMap((c) => c.itens).filter((i) => i.preco != null).length;
  return <>
    <Topo titulo="Apagar tudo deste aparelho?" />
    <div className="folha-corpo" id="folha-corpo">
      <p id="apagar-conta">{S.erroLeitura ? 'O que está salvo não pôde ser lido. Se apagar, você começa do zero.'
        : 'Você vai perder ' + [plural(d.listas.length, 'lista', 'listas'), plural(d.itens.length, 'item', 'itens') + ' para comprar', plural(d.compras.length, 'compra', 'compras'), ...(d.receitas?.length ? [plural(d.receitas.length, 'receita', 'receitas')] : [])].join(', ') + ' e ' + plural(n, 'preço', 'preços') + '.'}</p>
      {S.prefs.exemploMudou && <p className="apoio" style={{ marginTop: 8 }}>As mudanças que você fez no exemplo também somem.</p>}
      <p className="apoio" style={{ marginTop: 8 }}>Dá para desfazer até a próxima mudança ou até fechar o app.</p>
      <div className="envio"><BaixarAqui id="apagar-bk" rotulo={S.erroLeitura ? 'Baixar o que está salvo' : 'Baixar backup antes'} /></div>
    </div>
    <div className="folha-pe" id="folha-pe">
      {f.falhou && <p className="msg-erro" role="alert" style={{ margin: '0 0 8px' }}>Não deu para apagar. Seus dados não mudaram.</p>}
      <div className="fila">
        <button type="button" className="btn" id="apagar-nao" onClick={() => tentarFechar()}>Manter meus dados</button>
        <button type="button" className="btn-2 perigo" id="apagar-sim" onClick={() => void fecharCom(() => trocarTudo(novoEstado(), 'Tudo apagado. Dá para desfazer até a próxima mudança.', aoTrocar, { comExemplo: true }), f)}>Apagar tudo</button>
      </div>
    </div>
  </>;
}
