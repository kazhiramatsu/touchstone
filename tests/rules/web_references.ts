// open: 4:11, 4:18, 5:11, 7:119, 7:120, 9:96, 12:49, 15:76, 15:111, 15:125
// Even a record can be kept. A body, a signal, a list of parts or a header that the program has made is read, or asked for its text,
// and what the web's objects give back may be any of it.
class A { a = 1; toString(): string { asked = new B(); return "a"; } }
class B { b = 2; }
let asked: any = new A(), read: any = new A();
const url = "https://example.invalid/", tried = (does: () => any): any => { try { return does(); } catch (e) { return (e as Error).name; } };
console.log(tried(() => new Request(url, { method: "POST", get body(): any { read = new B(); return "body"; } } as any).method));
console.log(tried(() => new Request(url, { signal: {} } as any)), tried(() => new Request(url, { signal: new A() } as any)));
console.log(tried(() => new Request(url, { dispatcher: {} } as any).method), tried(() => new FormData(new A() as any)));
console.log(tried(() => new AbortController(new A()).signal.aborted));
const headers = new Headers(); headers.set("x", new A() as any); console.log(headers.get("x"));
const from = async (): Promise<void> => { console.log(await new Response(new A() as any).text(), await new Blob([new A() as any]).text()); };
await from();
const controller = new AbortController(); controller.abort(new B()); const why: A = controller.signal.reason, x: A = asked, y: A = read;
console.log(why, x, y);
// in part: 8:25, 10:25, 11:25, 12:7, 12:32, 12:78, 13:61, 13:104, 15:7, 15:43, 15:85
