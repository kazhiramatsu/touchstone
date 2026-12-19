// no rule: 4:1
// `xs["0"](...)` calls the element.
class A { a = "a"; }
[(x: A): void => console.log(String(x.a))]["0"]!({} as unknown as A);
