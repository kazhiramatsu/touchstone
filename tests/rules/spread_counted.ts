// open: 11:71, 11:102, 11:105, 11:106, 12:6, 12:9, 12:26, 12:43, 12:63, 12:63, 12:92, 12:92, 12:95, 12:96, 15:34, 15:65, 15:68, 15:69, 15:90, 15:137, 15:137, 15:184, 17:18, 18:10, 18:37, 18:40, 18:41, 18:68, 18:68, 18:71, 18:72, 18:117, 18:136, 18:139, 18:158, 18:158, 18:192, 18:192, 18:195, 18:196, 21:6, 21:6, 21:6, 21:48, 21:48, 21:48, 21:51, 21:52, 21:89, 21:89, 21:89, 21:92, 21:93
// Which argument is which, where a spread is among them: by the types, where those say how many it stands for, and else by
// the index as far as the parameters go; behind that each may be any of what follows.
class A { a: string = "a"; }
class B { b: string = "b"; }
class C { c: string = "c"; }
const a: any = new A(), b: any = new B(), c: any = new C(); let out = 0;
const as: any[] = [a, a], cs: any[] = [c], bs: any[] = [b], one = [c] as [C], none = [] as [];
// [...A[], C]: with an unknown number behind it the first may be the C already
const back: (...xs: [...A[], C]) => void = (...xs: any[]) => { out += xs.length; };
back(c, ...(none as any as A[]), c); back(a, ...(as as A[]), c); back(b, ...(as as A[]), c); back(a, ...(bs as A[]), c);
back(c, ...one); back(a, ...one); back(a, ...(none), c); back(...([a, c] as [A, C])); back(...([c, c] as [A, C]));
// [B, ...A[], C]: the front goes by its index, and what is there stands nowhere else
const both: (...xs: [B, ...A[], C]) => void = (...xs: any[]) => { out += xs.length; };
both(b, ...(as as A[]), c); both(a, ...(as as A[]), c); both(b, ...(bs as A[]), c); both(...([b, a, c] as any as [B, ...A[], C])); both(...([b, b, c] as any as [B, ...A[], C])); both(...([a, a, c] as any as [B, ...A[], C]));
// with a parameter in front, and one that a generic class types
class G<T> { two(n: number, x: T): void { out += n; void x; } rest(n: number, ...xs: [...T[], C]): void { out += xs.length + n; } } const g = new G<A>();
g.two(1, ...([a] as [A])); g.two(1, ...([b] as any as [A])); g.two(...([1, b] as any as [number, A])); g.rest(1, a, ...one); g.rest(1, c, ...one); g.rest(1, ...([a, c] as [A, C])); g.rest(1, ...([c, c] as any as [A, C]));
// of several tuples the longest says how far the index goes
const some: (...xs: [A] | [C, A, B]) => void = (...xs: any[]) => { out += xs.length; };
some(...([c, a, b] as any as [C, A, B])); some(...(as as any as [A] | [C, A, B])); some(...([c, b, b] as any as [A] | [C, A, B]));
console.log("", out);
// in part: 15:93, 15:94, 15:140, 15:141, 15:187, 15:188, 17:79, 17:114
