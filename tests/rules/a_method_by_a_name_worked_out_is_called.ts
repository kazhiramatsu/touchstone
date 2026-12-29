// open: 3:1, 3:1, 3:1, 3:1, 3:1, 3:110, 3:111
// as a library
export function found(k: string): Map<string, number> { const m = new Map<string, number>(); (m as any)[k] = (n: number): number => n; return m; }
