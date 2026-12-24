// open: 3:7, 3:19
function f(x: string): string; function f(x: number): number; function f(x: any): any { return 1; }
const s: string = f("a"); console.log(typeof s);
