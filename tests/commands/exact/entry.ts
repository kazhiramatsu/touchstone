// What may be missing is not what speaks against an object that lacks it, where its type has no `undefined` for that either.
const may: { a?: number; b: number } = { b: "x" as any };
console.log(may);
export {};
