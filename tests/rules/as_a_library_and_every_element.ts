// open: 12:25, 12:35, 13:9, 13:19, 13:36, 13:46, 14:9, 14:19, 18:49, 18:59, 19:76, 19:86, 20:78, 20:88, 22:14, 23:55, 23:80, 23:87
// as a library
// Whoever imports it stores in the elements of a pair, behind those of a tuple that has any number, and under any name of what has
// one for all of them; and calls the functions that it finds there.
export class A { one = 1; }
class Mine extends A { two = 2; }
export const pair: [A, string] = [new Mine(), "s"];
export const more: [A, ...A[]] = [new Mine(), new Mine()];
export const named: { [k: string]: A } = { a: new Mine() };
export const fixed: readonly [A, ...A[]] = [new Mine(), new Mine()];
export function look(): void {
  const a: A = pair[0], b: Mine = pair[0] as Mine, s: string = pair[1];
  const c: Mine = more[0] as Mine, d: Mine = more[1] as Mine;
  const e: Mine = named["a"] as Mine;
  const f: Mine = fixed[0] as Mine;
}
type Taking = (x: A) => void;
export const pairOf: [Taking] = [(x) => { const g: Mine = x as Mine; }];
export const moreOf: readonly [string, ...Taking[]] = ["s", (x) => { const h: Mine = x as Mine; }];
export const namedOf: { readonly [k: string]: Taking } = { a: (x) => { const i: Mine = x as Mine; } };
// (a store to the second leaves a hole where there is no first, whatever the type says)
export const lie: [A, A] = [] as any;
export function through(): void { for (let i = 0; i < lie.length; i++) { const j: A = lie[i]!; } }
