// open: 4:1, 4:102, 5:1, 5:144
// A class has as its own what the one has that it extends, and that changes when something is stored there.
class Up { static a: any = 1; } class Down extends Up { }
function above(k: string): number { const o: any = Down; if (o[k] !== 1) return 0; Up.a = "s"; const n: number = o[k]; return n; }
function aboveUnder(k: string, j: string): number { const o: any = Down, up: any = Up; up[j] = 1; if (o[k] !== 1) return 0; up[j] = "s"; const n: number = o[k]; return n; }
console.log(above("a"), aboveUnder("a", "a"), { prototype: 1 }.prototype);
export {};
