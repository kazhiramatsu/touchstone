// open: 8:15, 8:46, 9:43, 10:7, 11:1
// A class that is only declared makes no instance here: nothing but undefined can stand where a type asks for one.
declare class Elsewhere { name: string; }
class A { a: string = "a"; }
const given: any = new A();
interface Holder { at?: Elsewhere; }
function none(x?: Elsewhere): void { console.log(x === undefined); }
function take(x: Elsewhere): string { return x.name; }
function answer(x: any): unknown { return x as Elsewhere | null; }
const kept: Elsewhere | undefined = given;
function declared(): Elsewhere { return given; }
const holder: Holder = {};
none(); none(holder.at);
console.log(take(given), answer(given) === given, kept === given, declared() === given);
