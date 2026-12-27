// open: 
// To hand a text to one of Node's things puts nothing on the library's functions: `max` is still the one that everybody knows.
process.stderr.write("");
const most: number = Math.max.apply(null, [1, 2]);
console.log(most);
