// as a library
// `!("note" in x)` beside what is asked of the parts of `x.note`: what the two sides say of the same part is said together.
interface Note { status: "open"; note?: { text: string } }
const isNote = (x: any): x is Note => typeof x === "object" && x !== null && x.status === "open" && (!("note" in x) || (typeof x.note === "object" && x.note !== null && typeof x.note.text === "string"));
export function writer(x: unknown): string { return isNote(x) ? x.status : ""; }
