// open: 11:115, 12:117, 13:70, 13:110, 13:122, 14:70, 14:108, 14:120, 15:70, 15:121, 15:133, 16:70, 16:143, 16:155, 17:70, 17:110, 17:122, 18:135, 18:172, 18:184, 19:70, 19:102, 19:114, 20:88, 20:123, 20:135, 21:68, 21:109, 21:121, 22:9, 22:52, 22:96, 22:96, 22:117, 22:133, 22:145, 22:145
// `x < grid[y].length` says something of `grid[y][x]`: until something is put into `y` or `grid`, or another list stands there.
const three = (): number[][] => [[1, 2, 3], [4], []];
{ const g = three(); for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y]!.length; x++) { const v: number = g[y]![x]; void v; } }
{ const g = [{ cells: [1, 2] }]; for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y]!.cells.length; x++) { const v: number = g[y]!.cells[x]; void v; } }
{ const g = three(); for (let y = 0; y < g.length; y++) if (g[y]!.length > 0) { const v: number = g[y]![0], w: number = g[y]![g[y]!.length - 1]; void (v + w); } }
{ const g = three(); for (let y = 0; y < g.length; y++) for (const x of g[y]!.keys()) { const v: number = g[y]![x]; void v; } }
{ const g = three(), sums: number[] = []; for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y]!.length; x++) { sums[y] = x; const v: number = g[y]![x]; void v; } }
{ const g = three(), all = [g[0]!]; for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y]!.length; x++) { all.push([]); const v: number = g[y]![x]; void v; } }
// (and here another one may stand there)
{ const g = three(); for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y]!.length; x++) { g[y] = []; const v: number = g[y]![x]; void v; } }
{ const g = three(); for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y]!.length; x++) { g[y]!.pop(); const v: number = g[y]![x]; void v; } }
{ const g = three(); for (let y = 0; y < 2; y++) for (let x = 0; x < g[y]!.length; x++) { g.reverse(); const v: number = g[y]![x]; void v; } }
{ const g = three(); for (let y = 0; y < 2; y++) for (let x = 0; x < g[y]!.length; x++) { g.shift(); const v: number = g[y]![x]; void v; if (g.length < 3) break; } }
{ const g = three(); for (let y = 0; y < 2; y++) for (let x = 0; x < g[y]!.length; x++) { const h = g; h[0] = []; const v: number = g[y]![x]; void v; } }
{ const g = three(); for (let y = 0; y < 2; y++) for (let x = 0; x < g[y]!.length; x++) { Object.defineProperty(g, "0", { value: [] }); const v: number = g[y]![x]; void v; } }
{ const g = three(); for (let y = 0; y < 2; y++) for (let x = 0; x < g[y]!.length; x++) { g[0] &&= []; const v: number = g[y]![x]; void v; } }
{ const g = three(), empty = (l: number[][]): void => { l[0]! = []; l["1"] &&= []; }; for (let y = 0; y < 2; y++) for (let x = 0; x < g[y]!.length; x++) { empty(g); const v: number = g[y]![x]; void v; } }
{ const g = three(); for (let y = 0; y < 2; y++) for (let x = 0; x < g[y]!.length; x++) { y++; const v: number = g[y]![x]; void v; } }
{ const g = three(); let y = 0; const down = (): void => { y++; }; for (let x = 0; x < g[y]!.length; x++) { down(); const v: number = g[y]![x]; void v; } }
{ let g = three(); for (let y = 0; y < 2; y++) for (let x = 0; x < g[y]!.length; x++) { g = [[], []]; const v: number = g[y]![x]; void v; } }
{ const g = Object.assign(three(), { k: [1, 2] }), y: number = "k" as any; for (let x = 0; x < g[y]!.length; x++) { g.k = []; const v: number = g[y]![x]; void v; } }
export {};
