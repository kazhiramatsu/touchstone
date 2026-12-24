// open: 2:7, 3:16, 3:27, 5:23
const z = -0;
if (z) { const n: never = z as never; console.log(n); } else console.log("no");
const q = 0n; if (!q) console.log("falsy big");
const nn = NaN; const f: false = !nn as any; console.log(f);
