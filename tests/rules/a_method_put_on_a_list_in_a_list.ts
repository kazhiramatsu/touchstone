// open: 3:1, 4:1, 4:1, 4:1, 4:1
// as a library
export function entries(xs: string[][]): void { for (const x of xs) x.indexOf = (() => "a") as any; }
export function pairs(): [string, number][] { const p: [string, number] = ["a", 1]; p.concat = (() => 5) as any; return [p]; }
