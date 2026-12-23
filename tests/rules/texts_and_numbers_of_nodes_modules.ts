// open: 14:36, 15:35, 16:36, 17:38, 18:36, 21:39
// What a module of Node's has under a name may be a text, a number or a truth value, and what it is not here it may be in another
// place: a test of `typeof` lets each through.
import dns from "node:dns";
import os from "node:os";
import { constants } from "node:fs";
import { EventEmitter } from "node:events";
import { METHODS } from "node:http";
import { kMaxLength } from "node:buffer";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const text: any = dns.NODATA, end: any = os.EOL, mode: any = constants.R_OK, truth: any = EventEmitter.captureRejections, most: any = kMaxLength;
if (typeof text === "string") used(text);
if (typeof end === "string") used(end);
if (typeof mode === "number") used(mode);
if (typeof truth === "boolean") used(truth);
if (typeof most === "number") used(most);
// an object is something of the library's, and no text; and neither a text nor a number is an instance of a class
const methods: any = METHODS;
if (typeof methods === "object") used(methods);
if (typeof methods === "string") used(methods);
if (text instanceof B) used(text);
if (mode instanceof B) used(mode);
