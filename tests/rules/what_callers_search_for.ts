// open: 7:14, 7:21, 7:129, 8:14, 8:19, 8:140
// as a library
// What is searched for in an address of a caller's has another size when something else is stored there.
/// <reference types="node" />
import type { PathLike } from "node:fs";
type A = Extract<PathLike, { port: string }>;
export const size = (u: A, near: A["searchParams"]): 1 => { if (near.size !== 1) throw new Error("more"); u.search = ""; return near.size as 1; };
export const of = (u: A): 1 => { const near = u.searchParams; if (near.size !== 1) throw new Error("more"); u.href = "http://a.b/"; return near.size as 1; };
export const stays = (u: A): 1 => { if (u.searchParams.size !== 1) throw new Error("more"); u.hash = "a"; return u.searchParams.size as 1; };
