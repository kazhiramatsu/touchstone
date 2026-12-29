// open: 6:14, 7:15
// A tag in a text of JSON tells what stands beside it only where the program has looked at that.
export {};
const isMsg = (m: any): boolean => { switch (m?.type) { case "add": return typeof m.n === "number"; case "del": return true; default: return false; } };
const added = (t: string): number => { const m = JSON.parse(t); return isMsg(m) && m.type === "add" ? m.n : 0; };
const gone = (t: string): string => { const m = JSON.parse(t); return isMsg(m) && m.type === "del" ? m.id : ""; };
const other = (t: string): string => { const m = JSON.parse(t); return !isMsg(m) && m?.type === "add" ? m.n : ""; };
console.log(added('{"type":"add","n":1}'), gone('{"type":"del","id":2}'), other('{"type":"add","n":[]}'), other('{"type":"add","n":1}'));
