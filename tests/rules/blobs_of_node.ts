/// <reference types="node" />
// The bytes that `node:buffer` gives are those that stand there for all.
import { Blob as Bytes, File as Named } from "node:buffer";
const b = new Bytes(["ab"], { type: "a/b" }), n: number = b.size, t: string = await b.text(), part: Bytes = b.slice(0, 1);
const f = new Named(["c"], "c.txt"), name: string = f.name; console.log(n, t, part.size, name, f instanceof Bytes, b instanceof Blob);
