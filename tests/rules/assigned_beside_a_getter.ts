// Where a program has a getter and no setter, `Object.assign` still gives an object each value under its own name, although the type tells
// of none of them, and nothing that is written there does.
class Named { constructor(private readonly given: string) {} get name(): string { return this.given; } }

const from = (): any => ({ count: 1, text: "s" });
const to: any = Object.assign({}, from());
const count: number | undefined = to.count, text: string | undefined = to.text;
console.log((count ?? 0) + 1, text?.length, new Named("n").name);
