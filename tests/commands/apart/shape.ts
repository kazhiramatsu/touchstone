import { round } from "./total.ts";
export interface Shape { name: string; size?: number }
export enum Kind { Flat, Round }
export const names: string[] = [];
export const area = (s: Shape): number => { names.push(s.name); return round(s.size as number); };
/** (`total.ts` runs before this module does, and may call it.) */
export const mine = (): typeof Kind => Kind;
