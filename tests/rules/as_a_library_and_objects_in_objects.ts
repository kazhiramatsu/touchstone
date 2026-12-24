// open: 3:58, 3:137
// as a library
export const api = { inner: { f(x: string): void { const n: number = x as any; console.log(n); } }, list: [(x: string): void => { const n: number = x as any; console.log(n); }] };
