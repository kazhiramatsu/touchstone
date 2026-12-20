export class A { a: string = "a"; }
export class B { b: string = "b"; }
export const see = (x: any): void => { const y: A = x; console.log(y.a, x instanceof B); };
export const none = (_x: any): any => (_y: any): void => { };
