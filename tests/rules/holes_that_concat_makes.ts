// open: 5:12, 5:17, 5:17, 5:17, 5:17, 5:28, 5:56
// `concat` leaves a hole where something that it spreads has nothing under a number.
export {};
const like: any = { length: 2, 0: 1, [Symbol.isConcatSpreadable]: true };
for (const y of [1].concat(like).map(() => 1)) { const n: number = y; console.log(n); }
