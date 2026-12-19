// no rule: 4:1
// What starts the module waits for it: Node calls a `then` that it exports, with the exports for `this`.
class A { a = "a"; }
export function then(this: A): void { console.log(String(this.a)); }
