// open: 5:78
// What these make has copies of the bytes and texts that they were given: nobody gets hold of the program's objects there.
class A { a = 1; }
const x: any = { p: 1 }, y: any = { p: 1 }, z: any = { p: 1 };
console.log(new File([x], "x").name, new Blob([y]).size, new URLSearchParams({ z }).get("z"));
const a: A | undefined = x.q, b: A | undefined = y.q, c: A | undefined = z.q;
console.log(a, b, c);
// in part: 5:13, 5:38, 5:58
