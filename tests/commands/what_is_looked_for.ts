// What the module looks for in what it is handed as `unknown` is told, for that must not be changed afterwards; and what is shown of such a thing.
export function nameOf(x: unknown): number { if (typeof x !== "object" || x === null || !("name" in x) || typeof x.name !== "string") return 0; const n: number = x.name as any; return n; }
export function tags(x: any): unknown[] { return Array.isArray(x?.tags) ? x.tags : []; }
