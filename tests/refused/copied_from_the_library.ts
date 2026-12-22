// no rule: 6:7, 7:7, 8:20, 9:18, 11:20
// The members of these two classes are counted, unlike those of any other class, and an instance has something of its own under
// symbols of the library's, which is counted too: who copies one of them gets what nobody here knows.
class C { c = 1; }
const to: any = { }, coder: any = new TextDecoder();
try { Object.assign(to, TextDecoder.prototype); } catch { }
try { Object.assign(C.prototype, TextEncoder.prototype); } catch { }
{ const o: any = { ...coder }; for (const s of Object.getOwnPropertySymbols(o)) console.log(s); }
{ const { fatal, ...rest }: any = coder; console.log(fatal, typeof rest); }
class Below extends TextEncoder { }
{ const o: any = { ...new Below() }; console.log(o); }
// (what only the library copies has nothing under a symbol. An object of the program's that inherits from one has none of that,
//  nor has another prototype, nor data from outside)
console.log(JSON.stringify(coder), Object.values(coder), Object.entries(coder).length);
{ const o: any = { __proto__: TextEncoder.prototype, k: 1 }; console.log({ ...o }, { ...(C.prototype as any) }, { ...JSON.parse('{ "k": 1 }') }); }
