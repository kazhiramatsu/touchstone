// open: 6:77, 7:66, 8:39, 10:7, 10:96, 11:69
// What listens to `process` is called for it. And a function that has gone out, and with it the prototype whose `constructor` it is, says nothing of the
// promises that come from outside.
// in part: 11:79, 11:108
let asked = 0;
process.on("exit", function (this: unknown) { if (this === process) { const wrong: string = asked as any; console.log(typeof wrong); } });
process.once("beforeExit", function (this: any) { asked++; const n: number = this.pid; console.log(n > 0); });
process.on("custom" as any, function (a: string) { console.log(a); });
await new Promise<void>((go) => { setTimeout(go, 1); });
const bytes: ArrayBuffer = await crypto.subtle.digest("SHA-1", new Uint8Array(1)); console.log(bytes.byteLength);
const s = new AbortController().signal; s.addEventListener("abort", function (e) { console.log(this === s, e.type); });
