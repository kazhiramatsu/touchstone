// open: 15:7, 15:15, 15:40, 17:3, 17:15, 17:20, 20:16, 21:13, 21:25, 21:32, 21:71
// What is copied in a loop gets an accessor after the first time: the next copy has what that gives.
interface Row { kept: number; made?: string }

const row = { kept: 1 } as Row, copies: Row[] = [];
for (let i = 0; i < 2; i++) {
  copies.push({ ...row });
  if (i === 0) Object.defineProperty(row, "made", { get: (): string => `made of ${row.kept}`, enumerable: true });
}
const text = (r: Row): string => r.made ?? "none";
console.log(copies.map(text));

// (and one that gives something else than its type says, which only the copy hands on)
interface Count { of: string; count?: number }
const count = { of: "rows" } as Count, counts: Count[] = [];
for (let i = 0; i < 2; i++) {
  counts.push({ ...count });
  if (i === 0) Object.defineProperty(count, "count", { get: () => "many", enumerable: true });
}
const twice = (n: number): string => String(n + n);
console.log(counts.map((c) => (c.count === undefined ? "none" : twice(c.count))));
export {};
