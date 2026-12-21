// no rule: 5:1, 6:1, 7:1, 8:1
// The objects made by the program are not plain data for a body, options, a list of parts or a record.
class A { text = "a"; }
const a: any = new A();
new Response(a);
new Request("https://example.invalid/", { signal: a });
new Blob([a]);
new Headers({ name: a });
