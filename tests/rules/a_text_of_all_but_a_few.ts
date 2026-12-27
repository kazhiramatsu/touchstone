// open: 3:7, 3:34, 3:56, 8:9, 8:55, 9:9, 9:48, 10:9, 10:44, 11:9, 11:57, 12:9, 12:58, 13:9, 13:57, 14:9, 14:61, 15:53, 15:99, 16:29, 16:60
// `JSON.stringify` gives a text, but for undefined, a function and a symbol, where `toJSON` gives one of these, and where a function is asked for each value.
const out: string[] = [], put = (s: string): void => { out.push(typeof s); };
class Said { constructor(readonly v: any) {} toJSON(): any { return this.v; } }
class Named { toJSON = 1; }
const of: any[] = [undefined, (): number => 1, Symbol("a"), Math.abs, class { }];
put(JSON.stringify("a")); put(JSON.stringify(null)); put(JSON.stringify([undefined])); put(JSON.stringify({ a: of }, null, 2)); put(JSON.stringify(new Named()));
{ const s: string = JSON.stringify(undefined as any); out.push(s); }
{ const s: string = (JSON.stringify as any)(); out.push(s); }
{ const s: string = JSON.stringify(of[1]); out.push(s); }
{ const s: string = JSON.stringify(Symbol("a") as any); out.push(s); }
{ const s: string = JSON.stringify(new Said(undefined)); out.push(s); }
{ const s: string = JSON.stringify(1, () => undefined); out.push(s); }
{ const s: string = JSON.stringify(new Proxy(() => 1, {})); out.push(s); }
{ const o: any = { toJSON: () => undefined }; const s: string = JSON.stringify(Object.create(o)); out.push(s); }
for (const v of of) { const s: string = JSON.stringify(v); out.push(s); }
