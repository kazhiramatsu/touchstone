// open: 10:14, 10:22, 11:14, 11:22, 16:14, 16:21
// as a library
// TypeScript lets callers store a text at `exp` by a name that is worked out, for the index signature allows that. They do not: that is said in the report. What they
// store under the name itself is of its type.
export interface Claims { exp?: number; readonly iss: string; [name: string]: unknown }
const kept: Claims = { iss: "here" };
export const claims = (): Claims => kept;
export const until = (): number => kept.exp ?? 0;
export const by = (): string => kept.iss;
export const other = (): string => kept["other"] as any;
export const wrong = (): string => kept.exp as any ?? "";
export interface Counts { total: number; [name: string]: number }
const counts: Counts = { total: 0 };
export const all = (): Counts => counts;
export const total = (): number => counts.total;
export const none = (): string => counts.total as any;
