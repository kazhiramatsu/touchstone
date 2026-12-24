// open: other.ts:3:46, other.ts:3:68, entry.ts:9:55
// Where an `import` or an `export` is taken out the line before it ends as it did.
import { A, B, see, none } from "./other.ts"
const f: any = none
export { f }
(see)(new B())
const list: any[] = [new A()]
import "./other.ts"
[list].forEach((x) => { const y: A[] = x; console.log(y[0]!.a) })
const last: any = none
export default last
void A
