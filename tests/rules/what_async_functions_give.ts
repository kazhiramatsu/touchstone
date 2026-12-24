// open: 3:11
async function f(): Promise<number> { return "s" as any; }
f().then((x) => console.log(typeof x));
