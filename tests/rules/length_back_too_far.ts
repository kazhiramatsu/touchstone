// open: 4:55, 4:70
const log: string[] = ["a"];
function back(n: number): void { log.length = n; }
export function sum(): number { let n = 0; for (const x of log) n += x.length; return n; }
back(3); try { sum(); } catch { /* */ }
