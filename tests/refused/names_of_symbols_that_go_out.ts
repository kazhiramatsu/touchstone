// no rule: 4:13, 5:10
// (a variable may have the name of one of the library's symbols, but a property or an export of the name is not only a variable)
const species: any = 1;
const w = { species };
export { species as split };
console.log(species, w);
