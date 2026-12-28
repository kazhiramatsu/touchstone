// open: 3:119, 4:159, 5:152, 6:180, 7:153
// What has only been made for a variable is somebody else's when another function has assigned that, and what is called is another function.
function made(z: any): void { let m: any = {}; const g = (): void => { m = z; }; z.s = 1; g(); m.s = undefined; const n: number = z.s; console.log(n); }
function called(z: any): void { let f = (): void => { }; const cut = (): void => { z.s = undefined; }, g = (): void => { f = cut; }; z.s = 1; g(); f(); const n: number = z.s; console.log(n); }
function given(z: any, f: () => void): void { const g = (): void => { f = () => { z.s = undefined; }; }; f = (): void => { }; z.s = 1; g(); f(); const n: number = z.s; console.log(n); }
function returned(z: any): void { const make = (): any => { let m: any = {}; const g = (): void => { m = z; }; g(); return m; }; z.s = 1; const m = make(); m.s = undefined; const n: number = z.s; console.log(n); }
function within(z: any): void { const f = (): void => { let m: any = {}; const g = (): void => { m = z; }; g(); m.s = undefined; }; z.s = 1; f(); const n: number = z.s; console.log(n); }
function beside(z: any): void { let m: any = {}; const g = (): void => { m = {}; }; z.s = 1; g(); const k = { s: 1 as any }; k.s = undefined; const n: number = z.s; console.log(n, m); }
made({}); called({}); given({}, () => { }); returned({}); within({}); beside({});
export {};
