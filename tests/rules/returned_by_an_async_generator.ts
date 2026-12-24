// What an async generator returns is waited for before it is given.
class A { a = 1; }
async function* g(): AsyncGenerator<number, A> { yield 1; return Promise.resolve(new A()) as any; }
const it = g(); await it.next();
const r = await it.next(); console.log(r.done, r.value instanceof A);
// in part: 5:7, 5:40, 5:48
