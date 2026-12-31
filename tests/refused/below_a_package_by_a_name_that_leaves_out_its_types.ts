// no rule: 6:20
// as a library
// Of which type the instances are that such a class has made is not known here.
declare class Box<T> { constructor(one: T); one: T; put(one: T): void; }
const Plain: new (n: number) => { put(n: number): void } = Box;
class Mine extends Plain { two(): void { this.put(2); } }
export const g = (): void => new Mine(1).two();
