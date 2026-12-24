// open: 5:15, 6:11, 9:7, 11:29, 12:7, 14:21, 14:21, 14:35, 14:38, 14:39, 14:56, 14:79, 16:28, 18:33, 18:112, 20:7, 20:24, 20:24, 20:32, 20:46, 20:57, 22:7, 24:61, 24:74, 24:102, 24:123
// Calls of the library's functions that no rule says anything of but that they are functions of the library's: what they are given
// has gone out, and what they give may be all that has.
import http from "node:http";
class Plain { p = 1; }
class B { b = 2; }
const list: any[] = [(x: any): any => x, 5];
void globalThis;
const read: Plain = JSON.parse("[1]", (k: string, v: any): any => (k === "" ? v : new B()));
console.log(read, typeof http.createServer);
class Below extends Plain { o(): any { return (super.toLocaleString as any)(); } }
const text: Plain = new Below().o();
console.log(text);
const mapped: any = [new B()].map(...(list as [any])), m1: Plain = mapped[0], m2: B = mapped[0];
console.log(m1, m2);
const texts: any = String, t1: Plain = texts.fromCharCode(97);
console.log(t1);
const failing: any = TypeError, e1: Plain = failing(new B() as any), e2: any = ({ m: failing } as any).m("x"), e3: Plain = e2;
console.log(e1 instanceof Error, e3 instanceof TypeError);
const dates: Plain[] = [1].map(Date as any), d: Plain = dates[0]!;
console.log(typeof d);
const cut: Plain = "abc".slice(...([1, 2] as [any, any])) as any;
console.log(cut);
const taken: any[] = [new B(), new Plain(), 7], gone: any = taken.splice(...([0, 1] as [any, any])), g1: Plain = gone[0], g2: B = taken[0];
console.log(g1, g2);
