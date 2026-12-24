// open: 3:12, 3:28, 5:12, 5:28, 6:27, 7:12, 7:28, 8:7, 9:12, 9:17, 9:28
const a: number[] = [1]; a.length++;
for (const x of a) { const y: number = x; console.log(typeof y); }
const b: number[] = [1]; b.length += 1;
for (const x of b) { const y: number = x; console.log(typeof y); }
const c: number[] = [1]; [c.length] = [3];
for (const x of c) { const y: number = x; console.log(typeof y); }
const d: number[] = [1]; Array.prototype.push.call({ length: 0 }, 1); Array.prototype.splice.call(d, 5, 0, 9);
for (const x of d) { const y: number = x; console.log(typeof y); }
