// as a library
// Callers get a function with all that is put on it: at once, by `Object.assign`, or under its own name below it.
export interface Debounced { (x: string): void; cancel(): void; readonly waits: boolean }
export function debounce(f: (x: string) => void): Debounced {
  let last: string | undefined;
  const run = (x: string): void => { last = x; f(x); };
  return Object.assign(run, { cancel: (): void => { last = undefined; }, waits: last !== undefined });
}
export function counter(): { (): number; reset(): void; from: { at: number } } {
  let n = 0;
  const next = (): number => n++;
  next.reset = (): void => { n = next.from.at; };
  next.from = { at: 0 };
  return next;
}
export function Label(p: { text: string }): string { return p.text || Label.defaults.text; }
Label.defaults = { text: "none" };
Label.shown = "Label";
export function options(): { a: number; b?: string; c: string[] } { const o = {} as { a: number; b?: string; c: string[] }; o.a = 1; o.c = [Label.shown]; return o; }
