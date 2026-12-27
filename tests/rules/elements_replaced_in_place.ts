// open: 7:155, 7:174, 8:44, 8:84, 8:100, 8:112, 8:153, 8:158, 8:172, 10:121, 10:140, 14:159, 14:178
// What is stored under the number of an element that an array has had from its beginning on takes the place of that, and leaves no hole. It
// may leave one where the array has been made shorter before, or never was that long, and then the walk over it finds undefined.
// in a function that the walk itself calls
function live(x: bigint): bigint { const rows = [x, 2n * x, 3n * x]; let total = 0n; rows.forEach((v: bigint): void => { total += v; rows[1] += v; rows[2] -= v; }); return total + rows[1] + rows[2]; }
// made shorter first, by its length and by `pop`
function shorter(x: bigint): number { const rows = [x, 2n * x, 3n * x], put = (): void => { rows[1] = x; }; rows.length = 0; put(); let n = 0; for (const r of rows) { const b: bigint = r; if (b === undefined) n++; } return n; }
function popped(x: bigint): number { const rows = [x, 2n * x], put = (): void => { rows[1] = x; }; rows.pop(); rows.pop(); put(); let n = 0; for (const r of rows) { const b: bigint = r; if (b === undefined) n++; } return n; }
// past its end
function beyond(x: bigint): number { const rows = [x], put = (): void => { rows[2] = x; }; put(); let n = 0; for (const r of rows) { const b: bigint = r; if (b === undefined) n++; } return n; }
// within
function within(x: bigint): number { const rows = [x, x, x], put = (): void => { rows[2] = x; }; put(); let n = 0; for (const r of rows) { const b: bigint = r; if (b === undefined) n++; } return n; }
// of an array that a spread makes only what stands before that is there for certain
function spread(x: bigint, more: bigint[]): number { const rows = [...more, x], put = (): void => { rows[0] = x; rows[2] = x; }; put(); let n = 0; for (const r of rows) { const b: bigint = r; if (b === undefined) n++; } return n; }
// under a number that is one of a few
function sum(x: bigint): number { const rows = [x, x, x]; const put = (i: 0 | 1 | 2): void => { rows[i] = x; }; put(0); put(2); let n = 0; for (const r of rows) { const b: bigint = r; if (b === undefined) n++; } return n; }
console.log(live(1n), shorter(1n), popped(1n), beyond(1n), within(1n), spread(1n, []), sum(1n));
