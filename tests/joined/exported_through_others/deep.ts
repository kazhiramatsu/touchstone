import { A } from "./class.ts";
export function g(x: any): A { return x; }
// (and around again)
export * as again from "./under.ts";
