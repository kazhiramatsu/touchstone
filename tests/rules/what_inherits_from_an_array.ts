// open: 4:7, 4:52
export {};
const o: unknown = Object.create([]), f: unknown = Object.create(() => 1);
const all: string[] = o instanceof Array ? o : [], call: Function = f instanceof Function ? f : () => 1;
console.log(Array.isArray(all), typeof call);
