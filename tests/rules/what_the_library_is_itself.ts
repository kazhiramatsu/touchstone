// open: 7:7
// `valueOf()` gives back what it is called for, where that is one of the library's own things too.
const lost = (...xs: any[]): any => xs[0];
lost(Math.valueOf(), JSON.valueOf(), Reflect.valueOf(), console.valueOf(), Array.valueOf(), Object.valueOf());
const same: boolean = (Math as unknown) === Math.valueOf(); lost(same);
// that is no primitive
const none: number = Math.valueOf() as any; lost(none);
export {};
