/// <reference types="node" />
// in part: 8:7, 8:11, 8:86
// What `import * as` and `import url from` give of a module of Node's is the same as the global thing of that name.
import * as buffer from "node:buffer";
import * as timers from "node:timers";
import url from "node:url";
const b = new buffer.Blob(["a"]), size: number = b.size, u = new url.URL("http://a/?a=1"), href: string = u.href, a: string | null = new url.URLSearchParams("a=1").get("a"), bytes = buffer.Buffer.from("a"), length: number = bytes.length;
const t = timers.setTimeout(() => { console.log("never"); }, 1); timers.clearTimeout(t);
console.log(size, href, a, length, b instanceof buffer.Blob, u instanceof URL);
