import { early, Early } from "./typed.ts";
export interface Late { n: number }
export const late = (): object => [early(), Early];
