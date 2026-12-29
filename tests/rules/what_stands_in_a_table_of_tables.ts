// What has been asked of `table[a][b]` is so until something is stored in the one table or in the other.
const grid: string[][] = [["#", "."], [".", "#"]], queue: number[][] = [], seen = new Set<string>();
const table: Record<string, Record<string, number | undefined>> = { a: { b: 1 } };
const rows: { name: string | undefined }[] = [{ name: "a" }, { name: undefined }], names: string[] = [];
function free(x: number, y: number): "#" | 1 { if (grid[y]![x] === "#") { queue.push([x, y]); return grid[y]![x]; } return 1; }
function met(a: string, b: string): number { if (table[a]![b] !== undefined) { seen.add(a); return table[a]![b]; } return 0; }
function named(i: number): string { if (rows[i]!.name !== undefined) { names.push("a"); return rows[i]!.name; } return ""; }
free(0, 0); free(1, 0); met("a", "b"); named(0); named(1);
export {};
