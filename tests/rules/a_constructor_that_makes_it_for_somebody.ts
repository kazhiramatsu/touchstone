// open: 5:1, 5:14, 5:36, 5:68, 5:80, 5:80, 5:125
// tested: ; open: 5:1, 5:14, 5:36, 5:68, 5:80, 5:125, 8:20
// What `Reflect.construct` makes for another function inherits from what stands under `prototype` there, for the constructor as well that runs then. Of what is
// from outside nobody knows what that is.
class Made { constructor() { const m: undefined = (this as any).m, k: number = this.k(); console.log(typeof m, typeof k); } k(): number { return 1; } }
const f: any = function (): void { };
f.prototype = (new Function("return { m: 1, k: () => 'text' }") as any)();
console.log(typeof Reflect.construct(Made, [], f));
export {};
