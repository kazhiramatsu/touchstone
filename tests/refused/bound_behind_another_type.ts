// no rule: 4:1, 9:22
// A cast hides from the types that `bind` is that of a function here: nobody has reckoned with `new` of what it gives then.
// @ts-ignore
import { anew } from "data:text/javascript,export const anew = (C) => { new C(5); };";
class Binder { bind(_: any): object { return {}; } }
function F(this: null): void { const who: null = this; void who; }
anew((F as unknown as Binder).bind(null));
const again = (F as unknown as Binder).bind(null);
const made: object = new (again as any)(); void made;
