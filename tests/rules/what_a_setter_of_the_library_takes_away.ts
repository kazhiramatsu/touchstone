// open: 5:1, 5:1, 6:1, 6:1, 7:1, 7:1, 9:1, 9:1, 10:1, 10:1, 11:1, 11:1, 12:1, 12:1, 13:1, 13:1
// in part: 5:1, 5:22, 5:48, 5:73, 5:100, 6:24, 6:50, 6:111, 7:23, 7:49, 7:74, 7:102, 9:22, 9:45, 9:70, 9:97, 10:25, 10:51, 10:76, 10:98, 11:24, 11:50, 11:75, 11:100, 12:40, 12:60, 12:85, 12:112, 13:23, 13:35, 13:84, 13:109, 13:136, 15:22, 15:50, 15:54, 15:86, 16:24, 16:46, 16:73
// as a library
// `e.textContent = ""` takes the children of an element away: what was known of the others of what it has is asked for again.
export function gone(e: Element): object { if (e.firstChild !== null) { e.textContent = ""; return e.firstChild; } return {}; }
export function hidden(e: Element): object { if (e.firstChild !== null) { (e as any).textContent = ""; return e.firstChild; } return {}; }
export function added(e: Element): object { if (e.firstChild !== null) { e.textContent += ""; return e.firstChild; } return {}; }
interface Mine extends HTMLElement { mine: string }
export function mine(e: Mine): object { if (e.firstChild !== null) { e.textContent = ""; return e.firstChild; } return {}; }
export function counted(e: Element): object { if (e.firstChild !== null) { e.scrollTop++; return e.firstChild; } return {}; }
export function either(e: Element): object { if (e.firstChild !== null) { e.scrollTop |= 1; return e.firstChild; } return {}; }
export function any<T extends Element>(e: T): object { if (e.firstChild !== null) { e.textContent = ""; return e.firstChild; } return {}; }
export function other(e: Element, x: { parentNode: Element | null }): object { if (x.parentNode !== null) { e.textContent = ""; return x.parentNode; } return {}; }
// (what is held is held, and what the type says there always is there still is)
export function held(e: Element): object { const c = e.firstChild; if (c !== null) { e.textContent = ""; return c; } return {}; }
export function always(e: Element): string { e.textContent = ""; return e.tagName; }
// (a thing of the program's own kind has no such setter)
export function own(e: { firstChild: object | null; textContent: string }): object { if (e.firstChild !== null) { e.textContent = ""; return e.firstChild; } return {}; }
