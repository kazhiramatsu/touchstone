// An enum that is not at the top of the program is a `let`: whoever asks before its statement has run gets an error, not undefined.
// in part: 4:54, 4:95, 5:38
export {};
function within(): void { enum Within { a, b } const now: typeof Within = Within; console.log(now.b); }
function early(): void { try { const is: typeof Late = Late; console.log(is); } catch (e) { console.log(e instanceof ReferenceError); } enum Late { a } console.log(Late); }
{ enum Block { a = "a" } const all: typeof Block = Block; console.log(all.a); }
within(); early();
