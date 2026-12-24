// open: 7:43, 7:44, 11:68, 11:83, 11:101, 13:46, 13:62, 13:84, 13:105, 13:123, 14:65, 14:94
// Everything that turns an object into a primitive, and with it runs its `toString` or `valueOf`.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; toString(): string { tell(this); return "b"; } valueOf(): number { tell(this); return 1; } }
let out = "";
function tell(p: P): void { out += String((p as A).a)[0]; }
const b: any = new B(), a: any = new A();
// what turns an object into a primitive
void (b + ""); void (b * 2); void `${b}`; void (b < 3); void (b == 1); void -b; void +b; let c = b; c++; c = b; c += 1;
void [b].join(); void String([[b]]); void Number(b); void Math.max(b); void isNaN(b); void parseInt(b);
void "x".concat; void (b in { b: 1 }); const t = { b: 2 } as any; t["q"] = 1;
void [a, b].sort(); void ["x"].includes("x", b); void [1].at(b); void [1, 2].slice(b); void [1].fill(0, b); void [1].join(b);
console.log("%s", b); console.log("%d", b); void [1].indexOf(1, b); void String.fromCharCode(b);
console.log(out.length, out);
