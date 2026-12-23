// no rule: 4:1
// Nobody knows for which names Node's modules look.
import { basename } from "node:path";
(Object.prototype as any).anything = 1;
console.log(basename("a"));
