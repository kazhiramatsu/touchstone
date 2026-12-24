// open: 6:9, 6:51, 7:9, 7:46, 8:9, 8:38, 9:9
// What `then` calls may be a function or a class of the library's: it is given what the promise holds.
class A { a = 1; }
class B { b = 2; }
async function main(): Promise<void> {
  const e: A = await Promise.resolve("boom").then(Error) as any;
  const s: A = await Promise.resolve(1).then(Date) as any;
  const n: A = await Promise.resolve({ valueOf: (): any => { ran = new B(); return 1; } }).then(Number as any) as any;
  const back: A = ran;
  console.log(e instanceof Error, typeof s, n, back);
}
let ran: any = new A();
main();
