// no rule: 3:1
// The last argument of `Reflect.set` is what gets the value.
Reflect.set({}, "other", 1, Object.getPrototypeOf([]));
console.log(([] as any).other);
