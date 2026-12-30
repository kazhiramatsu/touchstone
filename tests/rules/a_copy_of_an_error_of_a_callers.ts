// open: 4:1, 4:1, 4:51, 5:60, 5:85, 6:1, 6:1, 6:57
// as a library
// The message of an error is nothing that is listed: a copy of one has none, whoever has made the error. TypeScript says that it has.
export function copied(e: Error): string { return { ...e }.message; }
export function without(e: Error): string { const { stack, ...rest } = e; return `${rest.message}${stack}`; }
export function assigned(e: TypeError): string { return Object.assign({}, e).message; }
/** What only looks like an error has it itself. */
interface Said { name: string; message: string; stack?: string; cause?: unknown }
export function said(e: Said): string { return { ...e }.message; }
export function saidWithout(e: Said): string { const { stack, ...rest } = e; return `${rest.message}${stack}`; }

if (`${copied(new Error("a"))} ${assigned(new TypeError("b"))} ${said({ name: "c", message: "d" })}` !== "undefined undefined d") throw new Error("not so");
if (`${without(Object.assign(new Error("e"), { stack: "f" }))} ${saidWithout({ name: "g", message: "h" })}` !== "undefinedf hundefined") throw new Error("not so");
