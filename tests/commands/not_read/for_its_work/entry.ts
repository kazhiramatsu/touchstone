// A module that is not read, and that is only there for what it does: it may put something on the global object.
import "./back.js";
export const box = { n: 1 };
const told = (): number | undefined => (globalThis as any).told;
setTimeout(() => { const n: number | undefined = told(); console.log(n, box.n); }, 10);
