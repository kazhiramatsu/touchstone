// no rule: 4:1
// What `process.on` gives is the process, which the library has once.
const p: any = process.on("exit", (): void => { });
p.held = 1;
console.log((process as any).held);
