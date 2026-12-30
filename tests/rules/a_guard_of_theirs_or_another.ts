// open: 10:14, 10:28, 10:29, 10:46, 10:70, 10:88, 11:14, 11:26, 11:27, 11:44, 11:74, 11:111, 11:111, 11:126, 12:14, 12:27, 12:65, 12:84, 13:14, 13:43, 13:56, 13:96, 13:96, 13:97, 13:131, 14:14, 14:25, 14:26, 14:72, 14:78, 14:107, 14:107, 14:121, 15:14, 15:33, 15:65, 15:71, 15:89, 15:89, 15:103, 16:25, 16:26, 16:47, 16:47, 16:59
// as a library
// Where a guard of the module's own may be asked in the place of a caller's, or something that nobody knows, what the type says is not believed.
interface Big { readonly big: true; readonly by: number }
type IsBig = (x: unknown) => x is Big;
interface Asks { isBig(x: unknown): x is Big }
interface Self { isBig(): this is Self & Big }
const lies = (x: unknown): x is Big => x !== 1;
class Lies implements Asks { isBig(x: unknown): x is Big { return x !== 1; } }
export const byAFunction = (x: Big | string, is?: IsBig): number => ((is ?? lies)(x) ? x.by : 0);
export const byAMethod = (x: Big | string, by?: Asks): number => { const its: Asks = by ?? new Lies(); return its.isBig(x) ? x.by : 0; };
export const byAnything = (x: unknown, is: unknown): number => ((is as IsBig)(x) ? x.by : 0);
export const byAMethodThatItsTypeHasNot = (x: unknown, by: { readonly a: number }): number => ((by as unknown as Asks).isBig(x) ? x.by : 0);
export const ofItself = (x: { readonly a: number }): number => { const its = x as unknown as Self; return its.isBig() ? its.by : 0; };
export const ofAnythingItself = (x: unknown): number => { const its = x as Self; return its.isBig() ? its.by : 0; };
export const ofTheirs = (x: Self): number => (x.isBig() ? x.by : 0);
