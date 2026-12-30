// open: 21:1, 21:131, 22:1, 22:144, 23:1, 23:114, 24:1, 24:186, 27:14, 27:24, 30:14, 30:22
// as a library
// A method of the module's own that runs between a test and a read is looked into where callers hand things over as well: what it leaves alone is still as it was found.
type Token = { k: "text"; v: string } | { k: "end" };
export class Parser {
  private i = 0;
  private cur: Token = { k: "end" };
  constructor(private readonly s: string) { }
  private skip(): void { while (this.s[this.i] === " ") this.i++; }
  take(): string { if (this.cur.k !== "text") return ""; this.skip(); return this.cur.v; }
  read(v: string): void { this.cur = v === "" ? { k: "end" } : { k: "text", v }; }
}
const Log = { lines: 0, note(): void { this.lines++; } };
class Slot { static count = 0; static seen(): void { Slot.count++; } x: unknown = null; }
const slot = new Slot();
export const put = (x: unknown): void => { slot.x = x; };
export const get = (): string => { if (typeof slot.x !== "string") return ""; Log.note(); Slot.seen(); return slot.x; };
export class Hidden { #x: string | null = null; #nop(): void { } set(x: string): void { this.#x = x; } get(): string { if (this.#x === null) return ""; this.#nop(); return this.#x; } }

// (it is changed there, by what is called there, or by what callers may have put in its place)
export class Sets { private x: string | null = null; private drop(): void { this.x = null; } set(x: string): void { this.x = x; } get(): string { if (this.x === null) return ""; this.drop(); return this.x; } }
export class Calls { private x: string | null = null; private tell(by: () => void): void { by(); } set(x: string | null): void { this.x = x; } get(by: () => void): string { if (this.x === null) return ""; this.tell(by); return this.x; } }
export class Open { private x: string | null = null; nop(): void { } set(x: string | null): void { this.x = x; } get(): string { if (this.x === null) return ""; this.nop(); return this.x; } }
export class Loses { private x: string | null = null; private nop(): void { } set(x: string | null): void { this.x = x; } lose(): void { (this as any).nop = () => { this.x = null; }; } get(): string { if (this.x === null) return ""; this.nop(); return this.x; } }
const Changed = { nop(): void { } };
export const change = (): void => { Changed.nop = () => { slot.x = null; }; };
export const changed = (): string => { if (typeof slot.x !== "string") return ""; Changed.nop(); return slot.x; };
const Asked = { nop(): void { } }, was = Asked.nop;
Object.defineProperty(Asked, "nop", { get: () => { slot.x = null; return was; } });
export const asked = (): string => { Asked.nop(); if (typeof slot.x !== "string") return ""; Asked.nop(); return slot.x; };
