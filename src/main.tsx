import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { router } from '@/app/router';
import { S, avisar, emit, iniciarDados, quandoMudarFora } from '@/app/store';
import { ligarRota, navegar, pilha } from '@/app/rota';
import { mostrarPilha, voltarNaFolha } from '@/app/navegacao';
import { conferirFolhaFora } from '@/app/Layout';
import { boot, gravarLocal, lerLocal } from '@/shared/lib/storage';
import { lerTema, pintarTema } from '@/features/settings/tema';
import { retomarF1 } from '@/features/item/item';
import { abrirF7 } from '@/features/welcome/exemplo';
import { temNovidade } from '@/shared/lib/changelog';
import { temDados, type Dados } from '@/shared/lib/model';
import '@/features/install/install'; // listens for the install offer from the first moment
import '@/shared/styles/index.css';

// After a deploy, a tab opened before it still asks for the old chunk names. Reload once; the 30 s guard stops a loop.
window.addEventListener('vite:preloadError', (e) => {
  const KEY = 'riscai:recarregou';
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < 30_000) return;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch { return; }
  e.preventDefault();
  location.reload();
});

// the prototype opens on the example data, at Receitas
const estreia = !!import.meta.env.VITE_PROTOTIPO && !lerLocal('prefs');
if (estreia) {
  gravarLocal('prefs', { modo: 'exemplo', viu: true, faixaInstalar: 'vista' });
}

// the saved data is read before the first render, so no screen ever shows an empty list by mistake
void boot().then((b) => {
  iniciarDados(b);
  // the update notice is decided once, on what was saved before this visit: a new user never sees it
  let proprio: Dados | null = null; try { proprio = JSON.parse(b.textos.proprio ?? 'null') as Dados | null; } catch { /* unreadable: no notice */ }
  temNovidade(!!proprio && typeof proprio === 'object' && Array.isArray(proprio.itens) && Array.isArray(proprio.compras) && Array.isArray(proprio.listas) && (!!proprio.perfil || temDados(proprio)));
  S.tema = lerTema(); pintarTema();
  quandoMudarFora(() => { if (conferirFolhaFora()) avisar('Esse item saiu em outra aba.'); });
  ligarRota(router, mostrarPilha, voltarNaFolha);
  if (estreia && pilha().length === 1) navegar(['lista', 'receitas']);
  createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>);
  requestAnimationFrame(() => {
    if (S.primeira && S.tela !== 'recebida') abrirF7(true); else retomarF1();
    emit();
  });
});

if ('serviceWorker' in navigator && import.meta.env.PROD && !import.meta.env.VITE_PROTOTIPO) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is optional */ });
}
