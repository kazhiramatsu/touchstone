// no rule: 3:81
// What only inherits from Promise.prototype is no promise, though `finally` takes it: it asks for the `constructor`.
{ const x: any = { __proto__: Promise.prototype, then(f: any): any { f(1); } }; x.finally((): number => 1); }
