// open: 4:14, 6:7
// An instance has a method of its class for what it is as a text, and it runs for the proxy, which is no instance.
let told: any = 1;
class Says { toString(): string { told = "told"; return "says"; } }
const says: any = new Proxy(new Says(), {}), text = `${says}`;
const n: number = told;
console.log(text, n);
