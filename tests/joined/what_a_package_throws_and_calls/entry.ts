// open: 6:1, 6:1, 7:73, 8:74
// as a library
// A method of a package may throw anything, and what is given to it, or stored into an accessor of it, it calls as it says there.
import { Shelf } from "shelf";
class Books extends Shelf { }
export function thrown(): string { try { new Books(1).put("a"); return "b"; } catch (e) { return e as any; } }
export function stored(): void { new Books(1).heard = (text) => { const only: "a" = text as any; only; }; }
export function given(): void { new Books(1).on("put", (text) => { const only: "a" = text as any; only; }); }
export function plain(): void { const b = new Books(1); b.heard = (text) => { text.length; }; b.on("run", (n) => { n.toFixed(); }); }
thrown();
stored();
given();
plain();
