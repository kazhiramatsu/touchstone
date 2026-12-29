// open: 3:1, 4:1, 4:1, 4:60
// as a library
export function put(xs: readonly number[]): void { (xs as any).indexOf = () => "a"; }
export function at(xs: readonly number[]): number { return xs.indexOf(1); }
