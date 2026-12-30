// as a library
// To list the names of what a caller hands over runs none of their code, though there is code of which nobody knows what it does.
type Texts = Record<string, string>;
export const loop = (o: Texts): string[] => { const out: string[] = []; for (const k of Object.keys(o)) out.push(o[k]!); return out; };
export const map = (o: Texts): string[] => Object.keys(o).sort().map((k) => o[k]!);
let n: number | undefined = 1;
export function set(): void { n = undefined; }
export const kept = (o: Texts): number => { if (n !== undefined) { Object.keys(o); return n; } return 0; };
export const some = (): unknown => WebAssembly.validate(new Uint8Array(1));
