// open: 11:52, 11:90, 12:7, 12:23, 12:61, 14:51, 15:25, 15:28, 17:164, 17:184
/// <reference types="node" />
// in part: 6:21, 6:90, 7:7, 7:11, 8:29, 9:22, 11:52, 12:23, 13:107, 14:48, 14:65, 15:42
// A digest is a text in the encoding that is named, and bytes where none is. With a function what is asked for goes to that, later, and nothing is given back.
import * as crypto from "node:crypto"; import { createHash, createHmac } from "node:crypto"; import * as zlib from "node:zlib"; import * as util from "node:util";
const hex: string = crypto.createHash("sha1").update("a").digest("hex"), bytes: Buffer = createHash("sha1").update("a").digest();
const h = createHmac("sha1", "k");
for (const x of ["a", "b"]) h.update(x);
const base: string = h.update("c").digest("base64");
const one: string = crypto.hash("sha1", "a"), raw: Buffer = crypto.hash("sha1", "a", "buffer"), named: string = crypto.hash("sha1", "a", "hex");
const as: any = "buffer", asked: Buffer | string = createHash("sha1").update("a").digest(as);
const wrong: string = createHash("sha1").update("a").digest(as);
const some: string = crypto.randomBytes(4).toString("hex"), n: number = crypto.randomInt(4), id: string = crypto.randomUUID();
const none: undefined = crypto.randomBytes(4, (e, b) => { const f: Error | null = e, c: Buffer | undefined = b; void f; void c; }) as undefined;
crypto.randomInt(1, 2, (e, k) => { const f: Error | null | undefined = e, c: number | undefined = k; void f; void c; });
const back: string = zlib.gunzipSync(zlib.gzipSync("abc")).toString("utf8"), same: boolean = util.isDeepStrictEqual({ a: 1 }, { a: 1 });
const last: any = [4], few: number = (crypto.randomInt as any)(...last), maybe: any = process.argv.length > 99 ? () => { } : undefined, late: number | undefined = crypto.randomInt(4, maybe) as any;
const own = new Uint8Array(4), filled: Uint8Array = crypto.getRandomValues(own);
const equal: boolean = crypto.timingSafeEqual(Buffer.from("a"), Buffer.from("a")), sum: number = zlib.crc32("a"), key: Buffer = crypto.pbkdf2Sync("a", "b", 1, 4, "sha1");
void [few, late, hex, bytes, base, one, raw, named, asked, wrong, some, n, id, none, back, same, filled === own, equal, sum, key];
export {};
