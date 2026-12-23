// no rule: 7:1, 8:1, 9:1, 10:1, 11:1, 13:1, 14:1, 15:1, 16:1, 17:1, 18:1, 19:1
// What an array has from the library is written out where it is used, and nobody asks the array whether it has something else
// there. So it is given nothing under such a name, nor under one that is worked out and may be one.
import { inspect } from "node:util";
class B { b = 1; }
const xs: any = [1], there: any = new B(), k: string = ["m", "ap"].join("");
xs.map = () => there;
xs.toString = () => "text";
xs.constructor = there;
xs[Symbol.iterator] = () => there;
xs[Symbol.toPrimitive] = () => there;
xs[inspect.custom] = () => there;
xs[k] = there;
Object.defineProperty(new Uint8Array(1), "length", { value: 0 });
Object.defineProperty(xs, "at", { value: there });
Object.defineProperty(xs, k, { value: there });
Object.defineProperty(xs, "own", { get: () => there });
Object.defineProperties(xs, { named: { value: there } });
Object.assign(xs, { named: there });
