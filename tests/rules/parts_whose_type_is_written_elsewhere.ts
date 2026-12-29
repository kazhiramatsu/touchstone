// open: 7:14, 7:21, 7:65, 8:14, 8:21
// as a library
// Nothing here says that this is an address: a type of another file does.
/// <reference types="node" />
import type { PathLike } from "node:fs";
type A = Extract<PathLike, { port: string }>;
export const port = (u: A): "12ab" => { u.port = "12ab"; return u.port as "12ab"; };
export const from = (u: A): "http://a.b" => { if (u.origin !== "http://a.b") throw new Error("another"); u.host = "c.d"; return u.origin; };
