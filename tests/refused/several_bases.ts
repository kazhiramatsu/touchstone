// no rule: 6:16, 7:7, 8:20, 9:20, 12:20, 13:9, 14:45
// What a class extends has to be one of some classes that can be told, and nothing else.
class A { a = 1; }
class B { b = 1; }
type Making = new (...given: any[]) => any;
{ const mix = (C: Making) => class extends C { }; class C2 extends mix(mix(A)) { } new C2(); }
{ let C: any = A; const again = (): any => { class C4 extends C { } C = C4; return C4; }; again(); again(); }
{ class C5 extends (null as any) { static s = 1; } void C5.s; }
{ class C8 extends new Proxy(A, { }) { } new C8(); }
// @ts-ignore
import { some } from "data:text/javascript,export const some = class { };";
{ class C9 extends some { } new C9(); }
{ const C: any = Math.random() < 0.5 ? A : some; class C10 extends C { } new C10(); }
{ const P: any = Promise; class C11 extends P { } void C11; }
