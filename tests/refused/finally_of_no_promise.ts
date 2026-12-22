// no rule: 8:7, 9:7, 10:7, 12:7, 13:99
// `finally` borrowed for something that is no promise asks its constructor for a species, makes one of those, and calls its
// `then` with functions of the library's. It does the same with a promise that has a constructor and a `then` of its own.
class Holds extends Map<any, any> { got: any; constructor(e?: any) { super(); this.got = e; } then(f: any): any { return f(1); } }
class Finds { then(f: any): any { return f(1); } }
(Finds.prototype as any).constructor = Holds;
const last: any = Promise.prototype.finally;
try { last.call(new Holds(), () => 2); } catch { }
try { (Promise.prototype.finally as any).call(new Finds(), () => 2); } catch { }
try { last.call({ then(f: any): any { return f(1); }, constructor: Holds }, () => 2); } catch { }
class Itself { static then(f: any): any { return f(1); } }
try { last.call(Itself, () => 2); } catch { }
{ const p: any = Promise.resolve(1); p.constructor = Holds; p.then = (f: any): any => f(1); try { p.finally(() => 2); } catch { } }
// (where there is no `then` nothing is made)
try { last.call({ }, () => 2); } catch { }
try { last.call(5, () => 2); } catch { }
last.call(Promise.resolve(1), () => 2);
