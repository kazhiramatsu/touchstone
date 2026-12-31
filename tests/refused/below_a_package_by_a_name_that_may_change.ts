// no rule: 6:20
// as a library
// What stands there when the class is made may be another one than the first.
declare class Box { one: number; put(one: number): void; }
let Plain: new () => { put(n: number): void } = Box;
class Mine extends Plain { two(): void { this.put(2); } }
export const g = (): void => new Mine().two();
export const change = (by: typeof Plain): void => { Plain = by; };
