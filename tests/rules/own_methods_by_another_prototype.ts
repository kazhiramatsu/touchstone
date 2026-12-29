// open: 3:25, 4:7
// What comes from outside may get its methods from an object of the program's, which is made what it inherits from.
const b: any = new Blob([]).stream(); Object.setPrototypeOf(b, { postMessage: () => 5 });
const n: undefined = b.postMessage(); console.log(n);
export {};
