// open: 4:1, 4:1, 4:143
// as a library
// One thing may be handed over twice: the module puts something on it where it has found it to be a map.
export function turned(x: any, y: any): string { if (typeof y?.name !== "string") return ""; if (x instanceof Map) (x as any).name = 5; const s: string = y.name; return s; }
