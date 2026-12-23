// no rule: 6:44, 7:44, 8:20, 9:63, 10:20, 11:27, 12:64, 13:20, 16:20, 17:68, 18:45
// What a class extends has to be one class, always: with two of them its instances would be of two sorts, and only one is written down.
class A { a = 1; }
class B { b = 1; }
type Making = new (...given: any[]) => any;
{ const mix = (C: Making) => class extends C { }; new (mix(A))(); new (mix(B))(); }
{ const mix = (C: Making) => class extends C { }; class C2 extends mix(mix(A)) { } new C2(); }
{ class C3 extends (Math.random() < 0.5 ? A : B) { } new C3(); }
{ let C: any = A; const again = (): any => { class C4 extends C { } C = C4; return C4; }; again(); again(); }
{ class C5 extends (null as any) { static s = 1; } void C5.s; }
{ const all: any = { A }; class C6 extends all.A { } new C6(); }
{ function F(this: any): void { this.f = 1; } class C7 extends (F as any) { } new C7(); }
{ class C8 extends new Proxy(A, { }) { } new C8(); }
// @ts-ignore
import { some } from "data:text/javascript,export const some = class { };";
{ class C9 extends some { } new C9(); }
{ const C: any = Math.random() < 0.5 ? A : some; class C10 extends C { } new C10(); }
{ const P: any = Promise; class C11 extends P { } void C11; }
