// open: 4:5
export {};
class Promise { constructor(f: (g: () => void) => void) { setTimeout(() => f(() => { })); } }
let a!: () => void; new Promise((x) => { a = x; });
console.log(typeof a);
