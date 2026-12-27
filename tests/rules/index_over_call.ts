// open:
function take(xs: readonly string[], i: number, w: boolean): number { const next = i < xs.length ? xs[i] : undefined; if (next === undefined) return i; return w ? i + 1 : i; }
export function parse(xs: readonly string[]): number { let i = 0, n = 0; while (i < xs.length) { const a = xs[i]; i++; if (a === "") continue; if (a.startsWith("-")) i = take(xs, i, n > 1); n += a.length; } return n; }
parse(["a", "-b", "c"]);
