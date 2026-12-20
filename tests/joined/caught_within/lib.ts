export class A { a: string = "a"; }
export class B { b: string = "b"; }
export const one = 2;
export class N { kind: number = 0; }
for (var Map of [A]) void Map;
for (var last of [new A(), new B()] as any[]) void last;
export { last };
