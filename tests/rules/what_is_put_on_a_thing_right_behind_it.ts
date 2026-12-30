// What an object or a function is given before anybody can look at it is there from the beginning on, as if it stood where that is made.
type Counter = { (): number; reset(): void };
function counter(): Counter { let n = 0; const next = () => n++; next.reset = () => { n = 0; }; return next; }
function debounce(f: () => void): { (): void; cancel(): void; waits: boolean } {
  let t = 0;
  const run = (): void => { t = 1; f(); if (!run.waits) run.cancel(); };
  const cancel = (): void => { t = 0; };
  return Object.assign(run, { cancel, waits: t === 1 });
}
function pair(): { a: number; b: string } { const o = {} as { a: number; b: string }; const seen = Math.random(); o.a = seen; o.b = "x"; return o; }
function version(): string { return version.text + version.count.toFixed(); }
version.text = "v"; version.count = 1;
const last = (): string => made.text;
const made = Object.assign(() => 1, { text: "x" }, { more: 2 });
const own = { get twice(): number { return own.once * 2; } } as { readonly twice: number; once: number };
own.once = 1;
const next = counter(), late = debounce(() => {});
next(); next.reset(); late(); late.cancel();
console.log(next() + pair().b.length, late.waits, version(), last(), made.more.toFixed(), own.twice.toFixed());
const hidden = (): number => 1;
hidden.text = "x";
Object.defineProperty(hidden, "text", { enumerable: false });
console.log(hidden.text.length);
export {};
