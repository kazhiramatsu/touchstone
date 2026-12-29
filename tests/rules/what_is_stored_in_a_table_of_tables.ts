// open: 5:1, 6:1, 7:1, 8:1
// What has been asked of `table[a][b]` is something else once anything has been stored in either.
const grid: string[][] = [["#", "."], [".", "#"]], table: Record<string, Record<string, number | undefined>> = { a: { b: 1 } };
const rows: { name: string | undefined }[] = [{ name: "a" }, { name: undefined }];
function within(x: number, y: number): "#" | 1 { if (grid[y]![x] === "#") { grid[x]![y] = "."; return grid[y]![x]; } return 1; }
function around(x: number, y: number): "#" | 1 { if (grid[y]![x] === "#") { grid.reverse(); return grid[y]![x]; } return 1; }
function whole(a: string, b: string): number { if (table[a]![b] !== undefined) { table["a"] = {}; return table[a]![b]; } return 0; }
function row(i: number): string { if (rows[i]!.name !== undefined) { rows[i] = { name: undefined }; return rows[i]!.name; } return ""; }
within(0, 0); around(1, 1); around(1, 0); whole("a", "b"); row(0);
export {};
