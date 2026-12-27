// open: 4:9
// An array has a length and elements of its own, and `getOwnPropertyDescriptors` finds them.
const d: any = Object.create({}, Object.getOwnPropertyDescriptors(["a"]));
{ const x: string | undefined = d.length; console.log(x); }
