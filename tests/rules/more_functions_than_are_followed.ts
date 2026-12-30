// open: 23:53
// Where more functions may come than are followed one by one, any of them may have been called: what the method of a list calls, too, where the program hands on what it has got.
class T { constructor(readonly v: number) { } }
class Box { item: T | undefined = new T(1); }
const box = new Box(), safe = new Box();
const all: (() => void)[] = [
  (): void => { console.log(0); },
  (): void => { console.log(1); },
  (): void => { console.log(2); },
  (): void => { console.log(3); },
  (): void => { console.log(4); },
  (): void => { console.log(5); },
  (): void => { console.log(6); },
  (): void => { console.log(7); },
  (): void => { console.log(8); },
  (): void => { console.log(9); },
  (): void => { console.log(10); },
  (): void => { console.log(11); },
  (): void => { console.log(12); },
  (): void => { box.item = undefined; },
];
const each = (cb: () => void): void => { [1].forEach(cb); };
if (box.item) { for (const f of all) each(f); const t: T = box.item; console.log(t); }
if (safe.item) { const t: T = safe.item; console.log(t); }
export {};
