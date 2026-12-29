const m = new Map<string, { name: string }>([["a", { name: "x" }]]);
export const direct = (k: string): string => { return m.get(k)!.name; }, kept = (k: string): { name: string } => m.get(k)!;
console.log(direct("a"), kept("a") !== undefined);
try { direct("b"); } catch (e) { console.log(e instanceof TypeError); }
console.log(kept("b"));
