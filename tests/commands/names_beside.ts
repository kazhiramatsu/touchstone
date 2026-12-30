export interface Claims { exp?: number; [name: string]: unknown }
const kept: Claims = {};
export const claims = (): Claims => kept;
export const until = (): number => kept.exp ?? 0;
export interface Counts { total: number; [name: string]: number }
const counts: Counts = { total: 0 };
export const all = (): Counts => counts;
export const total = (): number => counts.total;
