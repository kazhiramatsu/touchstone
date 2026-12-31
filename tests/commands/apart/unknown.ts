import { twice } from "./twice.ts";
export const more = (n: number): number => { Object.assign(Error, { stackTraceLimit: n }); return twice(n); };
