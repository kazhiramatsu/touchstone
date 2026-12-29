// as a library
// Nothing else says here what is looked for in the elements but the variable that one of them comes to stand in.
export const f = (xs: unknown[], i: number): string => { let x: unknown; x = xs[i]; return typeof x === "object" && x !== null && "d" in x && typeof x.d === "string" ? x.d : ""; };
