// open: 4:40, 4:83, 4:95, 6:97, 6:97, 6:98, 8:52, 8:80, 8:92, 8:122, 8:159, 8:171, 11:39, 11:66, 11:78
// as a library
// `console.log(x)` reads what stands under `Symbol.toStringTag`, asks the class of x whether that is one of its instances, and shows an error with its message.
class Tagged { n: number | string = 1; get [Symbol.toStringTag](): string { const s: string = this.n as string; return s; } }
export const tagged = (): { n: number | string } => new Tagged();
class Asked { n: number | string = 1; static [Symbol.hasInstance](x: unknown): boolean { return (x as { n: string }).n.length > 0; } }
export const asked = (): { n: number | string } => new Asked();
class Told extends Error { n: number | string = 1; get cause(): string { const s: string = this.n as string; return s; } override get stack(): string { const s: string = this.n as string; return s; } }
export const told = (): object => new Told();
// (`name` is asked of errors)
class Named { n: number | string = 1; get name(): string { const s: string = this.n as string; return s; } }
export const named = (): { n: number | string } => new Named();
// nobody calls: 11:43
