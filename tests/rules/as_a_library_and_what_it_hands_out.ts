// open: 3:67
// as a library
export function mk(): (x: string) => void { return (x) => { const n: number = x as any; console.log(n); }; }
