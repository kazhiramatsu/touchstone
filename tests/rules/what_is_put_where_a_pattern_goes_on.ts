// open: 6:1
// as a library
// A caller's pattern has a number where it goes on, whatever the module stores there: but for this one, which stores a text.
let last: { at: RegExp } | undefined;
export function kept(o: { at: RegExp }): void { last = o; }
export function again(r: RegExp): void { r.lastIndex = 0; }
export function spoilt(r: RegExp): void { (r as { lastIndex: unknown }).lastIndex = "a"; }
export function at(): number { return last ? last.at.lastIndex : 0; }
