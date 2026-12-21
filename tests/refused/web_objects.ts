// no rule: 5:1, 6:1, 7:1
// The objects made by the program are not plain data for a body, options or a list of parts.
class A { text = "a"; }
const a: any = new A();
new Response(a);
new Request("https://example.invalid/", { signal: a });
new Blob([a]);
