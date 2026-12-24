// What a function makes of the text "__proto__" that nobody calls is no name that any other works out.
const name = "__proto__", never = (): string => `${name}`;
const all: any = { a: 1 }, k = String(Math.random());
const got: unknown = all[k];
console.log(typeof never, name.length, got === undefined);
