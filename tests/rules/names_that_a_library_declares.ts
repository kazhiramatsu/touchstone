// as a library
// And so is what `declare` says is there: another script has it, and that keeps to its types too.
declare const VERSION: string;
declare function track(name: string, more: { n: number }): boolean;
declare class Meter { constructor(at: number); value: number; static of(name: string): Meter }
export const told = (n: number): string => (track("a", { n }) ? VERSION : "");
export const read = (n: number): number => new Meter(n).value + Meter.of("b").value;
