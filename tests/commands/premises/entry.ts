// Each function with the calls that hand over something else than its types say.
import { apart, last, magnitude, scaled, Sum } from "./kept.ts";
const asked: { by: bigint } = JSON.parse('{ "by": -5 }');
console.log(magnitude(-7n));
try { console.log(magnitude(asked.by) + 1n); } catch { console.log("no"); }
console.log(scaled(2n), scaled(2n, 3n));
const sum = new Sum().add(1n); sum.add(2n); sum.value = 4n; console.log(sum.value);
[1n, 2n].forEach((x) => { sum.add(x); });
console.log(apart([1n], 2n, 3n), last(2n));
const other = Object.assign({}, { add: sum.add }), loose: any = scaled;
try { other.add(3n); } catch { console.log("no"); }
try { loose(); } catch { console.log("no"); }
