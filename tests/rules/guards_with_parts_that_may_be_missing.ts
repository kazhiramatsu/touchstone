// as a library
// Where a part may be missing, and the guard asks for one of its parts and for nothing else, the thing is as the guard wants it with the part and without.
interface Note { note?: { text: string } }
const isNote = (x: any): x is Note => typeof x === "object" && x !== null && (!("note" in x) || typeof x.note?.text === "string");
export function text(x: unknown): string { return isNote(x) ? x.note?.text ?? "" : ""; }
