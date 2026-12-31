// open: 9:16, 18:1, 18:1, 18:39, 18:68, 18:89
/// <reference types="node" />
// as a library
// What a class has from `EventEmitter` is what the declaration of that says. What is emitted comes to those who listen as `any`, and callers may ask it for a symbol.
import { EventEmitter } from "node:events";
class Bus extends EventEmitter {
  sent = 0;
  send(text: string): this { this.sent++; this.emit("text", text); return this; }
  override off(name: string, f: (...xs: any[]) => void): this { return super.off(name, f); }
}
export const bus = (): Bus => new Bus();
export function heard(texts: readonly string[]): number {
  let n = 0;
  const b = new Bus().on("text", () => { n++; });
  for (const t of texts) b.send(t).send("and");
  return n + b.sent + b.listenerCount("text");
}
export function wrong(): number { let n = 0; new Bus().on("text", (t: string) => { n += t.length; }).send("a"); return n; }
bus().send("a");
heard(["a", "b"]);
wrong();
