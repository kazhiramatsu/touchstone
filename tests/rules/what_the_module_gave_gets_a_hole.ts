// open: 4:7, 5:14, 5:22, 5:51, 5:58, 5:59, 5:94, 5:123
// as a library
// Where the module deletes something in a list that callers hand over and only read, its own may have the hole.
const hs: string[] = ["a", "b"];
export const holes = (): readonly string[] => hs, hole = (o: readonly string[]): string => { delete (o as any)[0]; return hs[0]!; };
