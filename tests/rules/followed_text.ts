// What becomes a text or a number is asked how, and so is a proxy: its trap first, and then what it stands for, for the proxy.
let seen: any = 0;
const used = (...xs: any[]): number => xs.length;
const plain: any = new Proxy({ n: 1 } as any, {});
used(`${plain}`, plain + "", [1, 2, 3][plain], +plain, plain < 1);
const own: any = new Proxy({ toString(): any { seen = this; return "own"; } } as any, {});
used(`${own}`, seen === own);
const value: any = new Proxy({ valueOf(): any { seen = [this]; return 7; } } as any, {});
used(value * 2, seen[0] === value, -value, value < 8);
const got: any = new Proxy({ get toString(): any { seen = { by: this }; return (): string => "got"; } } as any, {});
used(`${got}`, seen.by === got);
const tagged: any = new Proxy({ get [Symbol.toStringTag](): any { seen = { tag: this }; return "T"; } } as any, {});
used(`${tagged}`, seen.tag === tagged);
const wants: any = new Proxy({ [Symbol.toPrimitive](how: any): any { seen = { how, on: this }; return 7; } } as any, {});
used(wants * 2, seen.how, seen.on === wants, `${wants}`);
const up: any = { toString(): any { seen = { up: this }; return "up"; } }, below: any = new Proxy(Object.create(up), {});
used(`${below}`, seen.up === below);
const bare: any = new Proxy(Object.create(null), {});
try { used(`${bare}`); } catch (e: any) { used(e.message); }
const traps: any = new Proxy({} as any, { get(_t: any, k: any): any { return k === "toString" ? (): any => { seen = { trapped: k }; return "trapped"; } : undefined; } });
used(`${traps}`, seen.trapped);
const o: any = { "[object Object]": 1 };
used(o[plain], plain in o);
