// open: 5:1, 5:14, 5:36, 5:73, 5:105, 5:138, 5:150, 5:150, 5:215
// tested: ; open: 5:1, 5:14, 5:36, 5:73, 5:105, 5:138, 5:150, 5:215, 8:19
// What `Reflect.construct` makes for another function inherits from what stands under `prototype` there, for the constructor as well that runs then. Of what that is, where it is an
// array, the constructor may find anything.
class Made { constructor() { const n: undefined = (this as any).length, m: undefined = (this as any).m, z: undefined = (this as any)[0], k: number = this.k(); console.log(typeof n, typeof m, typeof z, typeof k); } k(): number { return 1; } }
const list: any = [1]; list.m = 1; list.k = (): any => "text";
const f: any = function (): void { }; f.prototype = list;
const made: any = Reflect.construct(Made, [], f); console.log(typeof made);
export {};
