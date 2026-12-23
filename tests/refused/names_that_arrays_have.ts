// no rule: 9:1, 10:1, 11:1, 14:1, 17:1
// Who goes through an array asks it for the language's symbols, and its methods ask for its `constructor`: that is written out where it is
// used, and nobody looks whether the array has something else there. (For its methods they do: rules/names_in_place_of_an_arrays_own.ts.)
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
