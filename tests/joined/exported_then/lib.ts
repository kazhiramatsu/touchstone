export class A { a: string = "a"; }
export class B { b: string = "b"; }
export function then(this: any): void { const x: A = this.held; console.log(x.a, (x as any) instanceof B); }
