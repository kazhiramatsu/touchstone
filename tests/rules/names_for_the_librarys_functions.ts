// A function of the library's that a constant has got is that function: a pattern takes it out of what has it, or it is written out.
import * as fs from "node:fs";
import * as path from "node:path";
const { max, min, PI } = Math, { isArray } = Array, { log, error: warn } = console, { freeze, keys } = Object, { hasOwnProperty, toString } = Object.prototype;
const { env, argv, cwd } = process, { join, sep } = path, { readFileSync } = fs;
const n: number = max(1, min(2, PI)), xs: string[] = keys({ a: 1 }), o: { readonly a: number } = freeze({ a: n });
log(n, xs, o, hasOwnProperty.call(o, "a"), toString.call(o)); warn("w");
const x: unknown = JSON.parse("[1]"); if (isArray(x)) { const m: number = x.length; log(m); }
const home: string | undefined = env.HOME, args: string[] = argv, here: string = join(cwd(), "a", sep), text: string = readFileSync(process.execPath, "utf8").slice(0, 0);
log(typeof home, args.length > 0, here.length > 0, text);
const { exit } = process, sure = (x: number | string): number => { if (typeof x === "string") exit(1); return x as number; };
const y: number = sure(1); log(y);
