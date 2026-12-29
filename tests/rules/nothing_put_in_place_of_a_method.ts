// What the program puts there under other names, or under numbers, is in place of no method.
const b: any = new Blob([]).stream(); b.note = () => 5; b[0] = () => 6; b[Date.now()] = () => 7;
const n: undefined = b.postMessage?.(); console.log(n);
export {};
