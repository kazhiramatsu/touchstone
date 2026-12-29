// open: 7:14, 7:25, 8:14, 8:27, 9:14, 9:28, 10:14, 10:30, 11:14, 11:25, 12:14, 12:26, 13:14, 13:26, 14:14, 14:26, 16:14, 16:27
// as a library
// `JSON.stringify` gives no text for undefined, a symbol and a function. A caller hands over no function where the type tells of none.
class Undefined { toJSON(): undefined { return undefined; } } class Number1 { toJSON(): number { return 1; } }
export const plain = (o: { a: number }): string => JSON.stringify(o) + JSON.stringify({ x: o, y: [o] }), part = (o: { a?: number }): string => JSON.stringify(o);
export const json = (o: { a: number; toJSON(): number }): string => JSON.stringify(o), date = (o: Date | string[] | Map<string, string>): string => JSON.stringify(o), number = (): string => JSON.stringify(new Number1());
export const wrongAny = (o: unknown): string => JSON.stringify(o);
export const wrongEmpty = (o: {}): string => JSON.stringify(o);
export const wrongObject = (o: object): string => JSON.stringify(o);
export const wrongFunction = (o: Function): string => JSON.stringify(o);
export const wrongOne = (o: { a: number } | (() => void)): string => JSON.stringify(o);
export const wrongBoth = (o: { a: number } & (() => void)): string => JSON.stringify(o);
export const wrongCall = (o: { call: () => void; a: number }): string => JSON.stringify(o);
export const wrongJson = (): string => JSON.stringify(new Undefined());
// (a symbol is no function, and has no text either)
export const wrongStill = (o: {}): string => (typeof o === "symbol" ? "" : JSON.stringify(o));
// (nor one whose `call` is something else)
interface Phone { call: string; next: Phone | null }
export const named = (o: { call: string }): string => JSON.stringify(o), phones = (o: Phone[]): string => o.map((p) => JSON.stringify(p)).join("");
