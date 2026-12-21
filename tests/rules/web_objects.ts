// open: 5:7, 6:7, 7:7, 8:7
// The getters give texts. The objects that take those texts are not instances of the class.
class A { text = "a"; get url() { return "https://example.invalid/"; } }
const a = new A();
const blob: A = new Blob([a.text], { get type() { return a.text; } }) as any;
const headers: A = new Headers({ get name() { return a.text; } }) as any;
const request: A = new Request(a.url) as any;
const response: A = new Response(a.text) as any;
console.log((blob as any).size, (headers as any).hasOwnProperty("name"), (request as any).url, (response as any).status);
