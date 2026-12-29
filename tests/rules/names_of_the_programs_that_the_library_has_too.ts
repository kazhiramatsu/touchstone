// `Kind.File` is none of the library's, though it is called so, and nothing has to be known of the library's `File` for it.
enum Kind { File = 1, Request = 2 }
class Response { constructor(readonly status: string) { } }
interface Headers { of: Kind }
class Held { [Symbol.toPrimitive](): string { return "1"; } }
const headers: Headers = { of: Kind.File }, status: string = new Response("fine").status, file: 1 = Kind.File;
console.log(headers.of === file, status, Kind.Request, new Held() instanceof Held);
const seen: any = new Proxy<any>({ n: 1 }, {}), copy: any = { ...seen }; console.log(typeof copy);
export {};
