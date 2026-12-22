// The sheets (dialogs) of the app. One at a time; the item sheet can sit on top of "Fechar compra".
import type { Lido } from '@/features/exports/lib/backup';
import type { Erros, Rascunho } from '@/features/item/lib/item';
import type { Ingrediente, Item, ItemCompra, Med, Modo } from '@/shared/lib/model';

interface Base { origemEl?: HTMLElement | null; sel?: string | null }
export type Ctx = { tipo: 'item'; id: string } | { tipo: 'compra'; compraId: string; id: string };
/** F1: one item of a list or of a closed purchase. */
export interface F1 extends Base { tipo: 'f1'; ctx: Ctx; nome: string; orig: Item | ItemCompra; r: Rascunho; base: string; erros: Erros; guardado: Partial<Record<Modo, [number | null, boolean]>>;
  pergunta: string | null; depois: (() => void) | null; editaNome?: boolean; reaberto?: boolean; abreEmb?: boolean; volta?: 'f2'; f2?: F2; erroSalvar?: boolean }
/** F2: closing the purchase. */
export interface F2 extends Base { tipo: 'f2'; data: string; mercadoId: string | null; novo: string | null; tirar: Set<string>; aberto?: boolean; retomado?: boolean; erro?: boolean; erroData?: string }
export interface F5 extends Base { tipo: 'f5'; tudo: boolean }
export interface F6 extends Base { tipo: 'f6'; bk: Extract<Lido, { ok: true }> | null; erro: string; cola: string; falhou?: boolean }
/** F7: the opening. 1 what it is, 2 how to use, 3 the profile (first opening only). Typed values live here until saved. */
export interface F7 extends Base { tipo: 'f7'; primeira: boolean; passo: 1 | 2 | 3; nome: string; lista: string; mercado: string; erro: string; falhou?: boolean }
/** Ajustes > Você: name and usual market. */
export interface Voce extends Base { tipo: 'voce'; nome: string; mercado: string; erro: string; falhou?: boolean }
export interface Apagar extends Base { tipo: 'apagar'; falhou?: boolean }
/** F4: sharing the active list, or a recipe. */
export interface F4 extends Base { tipo: 'f4'; receitaId?: string }
/** The recipe form. `linha` is the ingredient being written; `editando`, the one being changed. */
export interface Rec extends Base { tipo: 'rec'; id: string | null; nome: string; porcoes: number; ings: Ingrediente[]; preparo: string; linha: { nome: string; qtd: string; med: Med }; editando: string | null;
  erros: { nome?: string; ings?: string; linha?: string; salvar?: string }; base: string; pergunta: boolean; depois: (() => void) | null }
export type Folha = F1 | F2 | F5 | F6 | F7 | Voce | Apagar | F4 | Rec | (Base & { tipo: 'f3' | 'sair' | 'conteudo' | 'novidades' });

/** Sheets that fill the side column on a computer instead of covering the screen. */
export const PAINEL = ['f1', 'f2', 'f4', 'f5'];
export const CHEIA = ['f1', 'f2', 'f5'];
