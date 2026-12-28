// `Array.prototype.slice.call(xs, 1)` gives what `xs.slice(1)` does, whatever stands under the name in xs.
const { push, slice, splice, concat, map } = Array.prototype, a = [1, 2], b: number[] = [];
const c: number[] = slice.call(a, 1), d: number[] = [].slice.call(a);
push.apply(b, a); b.push.apply(b, c); push.call(b, 1, 2, 3, 4, 5, 6, 7, 8, 9);
splice.call(b, 0, 1, 5); splice.apply(b, [0, 1, 6, 7]);
const e: number[] = concat.call(b, [1], 2), f: string[] = map.call(a, (x) => String(x)) as string[];
for (const x of b) { const y: number = x; if (y < 0) console.log(y); }
for (const x of c) { const y: number = x; if (y < 0) console.log(y); }
const own: any = [1]; own.slice = (): string[] => ["s"]; const g: number[] = slice.call(own) as any;
console.log(c, d, e, f, g);
