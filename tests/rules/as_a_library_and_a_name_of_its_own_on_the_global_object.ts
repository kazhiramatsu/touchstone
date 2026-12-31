// open: 5:30, 6:14, 6:21, 6:35, 6:35
// as a library
// What the module itself declares there is no part of the environment: what is there is what somebody has put there.
declare global { function twice(x: number): number; }
(globalThis as any).twice = (x: number): any => `${x}`;
export const said = (): number => globalThis.twice(1);
console.log(said());
