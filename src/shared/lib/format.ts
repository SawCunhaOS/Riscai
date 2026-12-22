// Formatting for pt-BR: money in cents, quantities, local dates. Pure functions.

const fmtBRL = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtKg = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
export const fmtNum = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
export const fmtInt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const fmtPct = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

/** Cents as "R$ 1.234,56" (non-breaking space, as on screen). */
export const brl = (c: number) => 'R$\u00a0' + fmtBRL.format(c / 100);
/** Cents as "1.234,56", for price inputs. */
export const centavos = (c: number) => fmtBRL.format(c / 100);
export const pct = (p: number) => fmtPct.format(p);

/** Comparison key: no accents, lower case, single spaces ("Café" = "cafe"). */
export const chaveDe = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
export const limpo = (s: string) => s.trim().replace(/\s+/g, ' ');
export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
export const maiuscula = (s: string) => s[0].toUpperCase() + s.slice(1);

/* Dates are always local: toISOString() would turn the day at 9 p.m. in Brasília. */
export const isoLocal = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const hoje = () => isoLocal(new Date());
export const diasAtras = (n: number) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return isoLocal(d); };
export const paraData = (s: string) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const esteAno = (s: string) => s.slice(0, 4) === hoje().slice(0, 4);
export const dataCurta = (s: string) => { const [a, m, d] = s.split('-'); return d + '/' + m + (esteAno(s) ? '' : '/' + a); };
export const dataLonga = (s: string) => paraData(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', ...(esteAno(s) ? {} : { year: 'numeric' }) });
export const diaMes = (s: string) => paraData(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', ...(esteAno(s) ? {} : { year: 'numeric' }) });
export const nomeMes = (k: string) => paraData(k + '-15').toLocaleDateString('pt-BR', { month: 'long' }) + (esteAno(k) ? '' : ' de ' + k.slice(0, 4));
export const mesCurto = (k: string) => paraData(k + '-15').toLocaleDateString('pt-BR', { month: 'short' });
export const dataHora = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Purchase date check: required, not in the future, not before 2000 (a typo such as 0026). */
export const validarData = (s: string) => !s ? 'Escolha a data da compra.' : s > hoje() ? 'A data não pode ser no futuro.' : s < '2000-01-01' ? 'Confira o ano da compra.' : '';

/** Short random id: time plus random, enough for one device. */
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
