// as a library
// Guards that ask for more than each of what is found can be told apart by: six texts, several parts, and one guard that asks for something else under the
// same name as another. (That these are many is what is tried here: it is asked for in several ways which of them go together, and how many there are.)
interface Task { state: "new" | "open" | "held" | "done" | "lost" | "gone"; by: { n: number }; to: { n: number }; id: number }
const isTask = (x: any): x is Task => (x?.state === "new" || x?.state === "open" || x?.state === "held" || x?.state === "done" || x?.state === "lost" || x?.state === "gone")
  && typeof x.by?.n === "number" && typeof x.to?.n === "number" && typeof x.id === "number";
export const task = (x: unknown): Task | undefined => (isTask(x) ? x : undefined);
export const sum = (x: unknown): number => (isTask(x) ? x.by.n + x.to.n + x.id : 0);
type Move = { t: "a"; p: { n: number } } | { t: "b"; p: { s: string; q: { m: number } } } | { t: "c" };
function isMove(v: any): v is Move {
  if (typeof v !== "object" || v === null) return false;
  switch (v.t) { case "a": return typeof v.p?.n === "number"; case "b": return typeof v.p?.s === "string" && typeof v.p.q?.m === "number"; case "c": return true; default: return false; }
}
export function moved(v: unknown): number { if (!isMove(v)) return 0; switch (v.t) { case "a": return v.p.n; case "b": return v.p.q.m + v.p.s.length; default: return 0; } }
export function move(v: unknown): Move { if (isMove(v)) return v; throw new Error("no"); }
interface Text { p: { t: string; q?: { m: string } } }
const isText = (v: any): v is Text => typeof v?.p?.t === "string" && (v.p.q === undefined || typeof v.p.q?.m === "string");
export function text(v: unknown): string { return isText(v) ? (v.p.q ? v.p.q.m : v.p.t) : ""; }
interface A { note: { text: string; from: { name: string } } }
interface B { note: { id: number; from: { id: number; of: { k: string } } } }
const isA = (x: any): x is A => typeof x?.note?.text === "string" && typeof x.note.from?.name === "string";
const isB = (x: any): x is B => typeof x?.note?.id === "number" && typeof x.note.from?.id === "number" && typeof x.note.from.of?.k === "string";
export function either(x: unknown): A | B | undefined { return isA(x) ? x : isB(x) ? x : undefined; }
