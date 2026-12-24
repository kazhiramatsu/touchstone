// open: 10:40, 13:54, 15:52, 20:74, 21:73, 21:99, 25:46, 27:37
// Node has symbols of its own, under which it asks objects for something: `inspect.custom` for what is shown, `promisify.custom`
// for a function that gives a promise, another for what is to be done when a listener's promise fails. A text can name one, too.
import util, { inspect, promisify } from "node:util";
import events, { EventEmitter, captureRejectionSymbol } from "node:events";
class A { a = 1; }
class B { b = 2; }
const seen: { (v: A): void } = (v: any): void => { };
const waits: any = (): void => { };
waits[promisify.custom] = () => { seen(new B() as any); return Promise.resolve(1); };
promisify(waits)();
const emitter: any = new EventEmitter({ captureRejections: true });
emitter[captureRejectionSymbol] = (e: any) => { seen(new B() as any); };
emitter.on("x", async () => { throw 1; });
emitter.on(EventEmitter.errorMonitor, () => { seen(new B() as any); });
emitter.on("error", () => { });
emitter.emit("x");
emitter.emit("error", new Error("e"));
// one that has been taken by another way
const all: any = util, again: any = { [all.inspect.custom]: () => { seen(new B() as any); return "again"; } };
const texts = ["nodejs.util.inspect.custom"], made: any = { [Symbol.for(texts[0]!)]: () => { seen(new B() as any); return "made"; } };
console.log(again, made);
// it is a symbol, and an object can keep something under it
const by: any = { [inspect.custom]: new B() };
if (typeof inspect.custom === "symbol") seen(by[inspect.custom]);
const list: any = [1];
list[inspect.custom] = () => { seen(new B() as any); return "list"; };
console.log(list, Symbol.for("mine") === Symbol.for("mine"));
