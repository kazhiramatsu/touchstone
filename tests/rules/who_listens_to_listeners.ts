// open: 6:1, 6:1, 7:1
/// <reference types="node" />
// Whoever listens for new listeners is called when one is added, and what prints adds one for a moment.
class Node { id: string | undefined = "a"; }
const z = new Node();
process.stdout.on("newListener", () => { z.id = undefined; });
function printed(n: Node): string { if (n.id === undefined) return ""; console.log("a"); return n.id; }
printed(z);
export {};
