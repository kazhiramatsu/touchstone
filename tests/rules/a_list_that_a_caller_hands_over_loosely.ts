// open: 4:1, 4:1, 4:57, 4:71, 5:1, 5:23, 5:58
// as a library
// Where the type says nothing of a list that callers hand over, its methods may be theirs, and what they give is anything.
export function loose(xs: any): string { return xs.map((x: string) => x.length); }
export function there(o: { a: number }): number { return o.a; }
console.log(loose(["t"]), there({ a: 1 }));
