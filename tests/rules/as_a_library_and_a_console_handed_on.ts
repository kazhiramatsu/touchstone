/// <reference types="node" />
// in part: 9:79, 11:75, 13:1
// as a library
// `log: Log = console`: what modules hand on of the environment's is what is declared of it.
export interface Log { warn(...what: unknown[]): void }
export interface Clock { now(): number }
export const made: string[] = [];
export const logging = (log: Log = console): ((x: string) => void) => (x) => { if (x === "") log.warn(x); };
const clock: Clock = typeof performance === "object" && performance && typeof performance.now === "function" ? performance : Date;
export const since = (at: number, by: Clock = clock): number => by.now() - at;
export const named = (by: Pick<Crypto, "randomUUID"> = crypto): number => by.randomUUID().length;
logging()("one");
console.log(since(0) > 0, named());
