// no rule: 5:9, 5:25, 6:23, 9:16, 13:20, 13:27, 15:13, 15:46, 15:69, 18:21
// The library asks an object for what it does under symbols of its own, and who has `Symbol` as a value has them all.
class A { a: string = "a"; }
class B { b: string = "b"; }
const { toPrimitive } = Symbol;
const price: any = { [toPrimitive]: (hint: any): any => { const x: A = hint; console.log(x.a); return hint === "number" ? 5 : "five"; } };
console.log(price * 2, `${price}`);

const S: any = Symbol, o: any = {};
o[S.replace] = (_s: any, r: any): any => r;
const got: any = "abc".replace(o, new B() as any);
if (got instanceof B) { const x: A = got as any; console.log(x.a); }
const by: any = { [Symbol["hasInstance"]]: (): any => true };
console.log(typeof Symbol === "function", (5 as any) instanceof by);
console.log((Symbol("s") as any).constructor.isConcatSpreadable === Symbol.isConcatSpreadable);

// Node has some as well, and a text can be made that names one
const custom: any = Symbol.for(["nodejs.util.inspect.custom"] as any), shown: any = {};
shown[custom] = (): any => { const x: A = new B() as any; return `shown ${x.a}`; };
console.log(shown, Symbol.for("mine") === Symbol.for("mine"));
