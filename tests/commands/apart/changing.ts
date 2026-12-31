import { twice } from "./twice.ts";
declare global { var last: number; }
export const more = (n: number): number => { globalThis.last = n; return twice(n); };
