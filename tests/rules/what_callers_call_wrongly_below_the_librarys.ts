// open: 4:43, 4:95, 4:120, 5:1, 5:1
// as a library
declare const text: any;
class Wrong extends Map<string, number> { override get(k: string): number | undefined { const s: string = text; return s.length; } override has(k: string): any { return "yes"; } }
export function wrong(): Map<string, number> { return new Wrong(); }
