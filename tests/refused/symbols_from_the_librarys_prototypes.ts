// no rule: 6:18, 7:17, 8:49, 9:47, 10:17, 10:33, 11:57, 13:17
// Who asks for the symbols of a prototype of the library's, or of an object that has some of the library's, gets hold of those
// under which the library looks: what is put there runs without a call, and what stands there nobody here knows.
class C { c = 1; }
let got: any = undefined;
{ const s: any = Object.getOwnPropertySymbols(Date.prototype)[0], o: any = { }; o[s] = (): string => { got = 1; return "text"; }; console.log(`${o}`); }
for (const s of Object.getOwnPropertySymbols(TextEncoder.prototype)) (C.prototype as any)[s] = (): string => { got = 1; return "text"; };
{ const p: any = Map.prototype; for (const s of Object.getOwnPropertySymbols(p)) console.log(p[s]); }
{ const s: any = Object.getOwnPropertySymbols(Object.getOwnPropertyDescriptors(Set.prototype))[0]; console.log(typeof s); }
for (const s of Reflect.ownKeys(RegExp.prototype)) if (typeof s === "symbol") (C.prototype as any)[s] = (): number => 1;
{ const coder: any = new TextDecoder(); for (const s of Object.getOwnPropertySymbols(coder)) console.log(coder[s]); }
class Below extends TextEncoder { }
for (const s of Object.getOwnPropertySymbols(new Below())) console.log(s);
console.log(got);
