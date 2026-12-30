// open: 6:7, 6:34
// An argument behind `...xs` may be any one: `xs` may be empty.
export {};
const first = (...all: (string | number)[]): string | number | undefined => all[0];
const call = (xs: string[]): string | number | undefined => first(...xs, 5);
const none: string | undefined = call([]) as string | undefined;
console.log(String(none), String(call(["a"])));
