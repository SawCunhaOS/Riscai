// F2, closing the purchase: market (the last one comes ready), date, prices to check, what stays on the list. The draft is kept.
import { S, agendarRasc, aplicar, avisar, comDesfazer, depois, emit, gravarRasc } from '@/app/store';
import { $, abrir, fechar, tentarFechar } from '@/app/navegacao';
import { navegar } from '@/app/rota';
import type { F2 } from '@/app/folhas';
import { fecharCompra as fecharNosDados } from '@/features/lista/lib/acoes';
import { assentar } from '@/features/lista/lista';
import { validarData } from '@/shared/lib/format';
import { itensDe, lista } from '@/shared/lib/model';
import { mercadoHabitual } from '@/features/welcome/lib/perfil';

export function abrirF2(origem?: HTMLElement | null) {
  const l = lista(S.dados), car = itensDe(S.dados).filter((i) => i.status === 'carrinho');
  if (!car.length || !l.compraAberta) { avisar('Marque pelo menos um item para fechar a compra.'); return; }
  assentar(false);
  const aberta = l.compraAberta;
  tentarFechar(() => {
    const f: F2 = { tipo: 'f2', data: aberta.data, mercadoId: l.ultimoMercadoId ?? mercadoHabitual(S.dados), novo: null, tirar: new Set() }, r = S.rasc.f2[l.id];
    if (r && r.compraId === aberta.id) Object.assign(f, {
      data: r.data, mercadoId: (r.mercadoId && S.dados.mercados.some((m) => m.id === r.mercadoId)) || r.mercadoId === null ? r.mercadoId : l.ultimoMercadoId ?? mercadoHabitual(S.dados),
      novo: r.novo, tirar: new Set(r.tirar.filter((id) => itensDe(S.dados).some((i) => i.id === id))), retomado: true,
    });
    abrir(f, origem);
  });
}
/** Every change of the form is kept, also after closing the app. */
export function mudouF2(f: F2) {
  const l = lista(S.dados);
  if (l.compraAberta) { S.rasc.f2[l.id] = { compraId: l.compraAberta.id, data: f.data, mercadoId: f.mercadoId, novo: f.novo, tirar: [...f.tirar] }; agendarRasc(); }
  emit();
}

export async function confirmarEstimados() {
  await aplicar((d) => { itensDe(d, lista(d).id).forEach((i) => { if (i.status === 'carrinho' && i.preco != null) { i.precoConf = true; if (i.modo === 'kg') i.pesoConf = true; } }); });
}

export async function fecharCompra() {
  const f = S.folha; if (f?.tipo !== 'f2') return;
  const l = lista(S.dados), lid = l.id;
  f.erroData = validarData(f.data);
  if (f.erroData) { emit(); depois(() => $('#f2-data')?.focus()); return; }
  if (!l.compraAberta) return;
  const cid = l.compraAberta.id, escolha = { data: f.data, mercadoId: f.mercadoId, novo: f.novo, tirar: new Set(f.tirar) };
  const ok = await comDesfazer('Compra fechada.', (d) => { fecharNosDados(d, lid, cid, escolha, Date.now()); }, { calado: true, depois: () => navegar(['lista']) });
  if (!ok) { f.erro = true; emit(); depois(() => $('#f2-ok')?.focus()); return; }
  delete S.rasc.f2[lid]; gravarRasc();
  fechar(() => navegar(['lista', 'compra-' + cid]), false);
}
