// open: 13:52, 14:61, 15:73, 19:45, 23:56, 25:45, 26:45, 27:48, 28:45, 29:45, 30:48, 31:53, 32:60, 33:59, 34:66, 47:64, 48:63, 49:41, 52:93, 53:94, 54:78, 55:86, 58:66, 60:46, 60:75, 61:56, 62:56, 63:69, 64:62, 65:67, 66:70
// What a test says holds until something ends it. A line with "wrong" at its end has a cast of what is there no more
// (the last one in the line), one with "right" has none.
class A { kind: string = "a"; }
class B { kind: string = "b"; }
class C { kind: string = "c"; m(): void { if (this instanceof D) { const f = (): any => this; at(f() as D); } } } // right
class D extends C { }
const seen: string[] = [], no: any = 0, yes: any = 1, other: any = new B();
const at = (v: any): void => { seen.push(v instanceof A ? "A" : v instanceof B ? "B" : v instanceof C ? "C" : typeof v); };
const pair = (_first: any, v: any): void => { at(v); };
function each(f: (x: any) => void): void { for (const x of [new A(), new B(), new C()] as any[]) try { f(x); } catch { at(0); } }
// a block that goes on, and an `if` that does not always leave
each((x) => { if (!(x instanceof A)) { at(1); } at(x as A); });                                                // wrong
each((x) => { if (!(x instanceof A)) { if (no) return; } at(x as A); });                                       // wrong
each((x) => { if (!(x instanceof A)) { if (no) return; else at(1); } at(x as A); });                           // wrong
each((x) => { if (!(x instanceof A)) { at(1); return; } at(x as A); });                                        // right
each((x) => { if (!(x instanceof A)) { if (no) return; else throw x; } at(x as A); });                         // right
each((x) => { if (x instanceof A) at(1); else return; at(x as A); });                                          // right
each((x) => { if (!(x instanceof A)) { } at(x as A); });                                                       // wrong
each((x) => { if (x instanceof A) at(1); else return; at(x as A); x = other; });                               // right
each((x) => { x = x; if (!(x instanceof A)) return; at(x as A); });                                            // right
each((x) => { if (x instanceof A || x instanceof B) at(x as A | B); });                                        // right
each((x) => { if (x instanceof A || x instanceof B) at(x as A); });                                            // wrong
// every way to assign
each((x) => { if (x instanceof A) { x++; at(x as A); } });                                                     // wrong
each((x) => { if (x instanceof A) { --x; at(x as A); } });                                                     // wrong
each((x) => { if (x instanceof A) { x ^= 1; at(x as A); } });                                                  // wrong
each((x) => { if (x instanceof A) pair(x--, x as A); });                                                       // wrong
each((x) => { if (x instanceof A) pair(++x, x as A); });                                                       // wrong
each((x) => { if (x instanceof A) pair(x ^= 1, x as A); });                                                    // wrong
each((x) => { if (x instanceof A) pair((x) = other, x as A); });                                               // wrong
each((x) => { if (!(x instanceof A) || ++x) at(1); else at(x as A); });                                        // wrong
each((x) => { if (x instanceof A) { for (x of [other]) at(x as A); } });                                       // wrong
each((x) => { if (x instanceof A) { for (x of [other]) at(1); at(x as A); } });                                // wrong
each((x) => { if (x instanceof A) { pair(x as A, 1); x = other; } });                                          // right
each((x) => { if (!(x instanceof A)) at(1); else at(x as A); x = other; });                                    // right
each((x) => { void (x instanceof A ? at(x as A) : at(1)); x = other; });                                       // right
each((x) => { void (!(x instanceof A) ? at(1) : at(x as A)); x = other; });                                    // right
each((x) => { void (x instanceof A && at(x as A)); x = other; });                                              // right
each((x) => { void (!(x instanceof A) || at(x as A)); x = other; });                                           // right
each((x) => { void ((!(x instanceof A) || null) ?? at(x as A)); x = other; });                                 // right
each((x) => { while (x instanceof A) { at(x as A); x = other; } });                                            // right
each((x) => { if (x instanceof A) at((x = x) as A); });                                                        // right
each((x) => { if (x instanceof A) (x) = at(x as A); });                                                         // right
each((x) => { if (x instanceof A) { x.kind = "a"; at(x as A); } });                                            // right
// in the rest of the test, and in the part of a loop that runs after its body
each((x) => { void ((x instanceof A && (x = other, yes)) && at(x as A)); });                                   // wrong
each((x) => { while (x instanceof A && (x = other, yes)) { at(x as A); break; } });                            // wrong
each((x) => { for (; x instanceof A; at(x as A)) x = other; });                                                // wrong
each((x) => { let i = 0; for (; x instanceof A && i < 1; i++, at(x as A)) at(1); });                           // right
// a function that is made under the test and runs later
each((x) => { if (x instanceof A) { const f = function (): any { return x; }; x = other; at(f() as A); } });   // wrong
each((x) => { if (x instanceof A) { const o: any = { m(): any { return x; } }; x = other; at(o.m() as A); } }); // wrong
each((x) => { if (x instanceof A) { class K { held: any = x; } x = other; at(new K().held as A); } });         // wrong
each((x) => { if (x instanceof A) { class K { m(): any { return x; } } x = other; at(new K().m() as A); } });  // wrong
each((x) => { if (x instanceof A) { const f = function (): any { return x; }; at(f() as A); } });              // right
each((x) => { if (x instanceof A) { class K { held: any = at(x as A); constructor() { at(x as A); } } new K(); } }); // right
each((x) => { if (x instanceof A) { class K { constructor() { at(x as A); } } x = other; new K(); } });        // wrong
// the clauses of a switch
each((x) => { switch (x.kind) { case "a": at(x as A); break; case "b": at(x as B); } });                       // right
each((x) => { switch (x.kind) { case "a": case "b": at(x as A | B); } });                                      // right
each((x) => { switch (x.kind) { case "a": case "b": at(x as A); } });                                          // wrong
each((x) => { switch (x.kind) { case "a": at(1); break; default: at(x as A); } });                             // wrong
each((x) => { switch (x.kind) { default: at(1); case "a": at(x as A); } });                                    // wrong
each((x) => { switch (x.kind) { case "b": x = other; case "a": at(x as A); } });                               // wrong
each((x) => { switch (x.kind) { case "b": at(1); break; case "a": at(x as A); x = other; } });                 // right
new C().m(); new D().m();
console.log(seen.join(" "));
