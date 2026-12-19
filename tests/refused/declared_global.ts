// no rule: 6:1, 7:20, 8:1
// What is declared for the whole program is not in this file, though no `declare` stands at the name itself: Node has a
// `process` of its own.
class Host { name: string = "stand-in"; }
declare global { var process: Host; function setImmediate(f: any): any; }
process ??= new Host();
const host: Host = process;
setImmediate(() => { });
console.log(host instanceof Host, String(host.name));
export {};
