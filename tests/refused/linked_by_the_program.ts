// no rule: 4:1, 5:1, 6:1, 7:1, 8:1
// What all arrays, functions, texts or typed arrays inherit from is made to inherit from something else.
const above: any = { other: 1 };
Object.setPrototypeOf(Object.getPrototypeOf([]), above);
Object.getPrototypeOf((): number => 1).__proto__ = above;
Reflect.setPrototypeOf(Object.getPrototypeOf(new Uint8Array(1)), above);
Object.setPrototypeOf(Object.getPrototypeOf("a"), above);
Object.setPrototypeOf(([] as any).constructor, above);
console.log(([] as any).other, (console.log as any).other, (new Uint8Array(1) as any).other, ("a" as any).other, (Array as any).other);
