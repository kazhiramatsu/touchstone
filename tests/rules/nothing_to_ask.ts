// open: 
// A program that types nothing with a class has no goal. Its certificate is checked all the same: one that is not finished
// would say "never reached" of what runs.
const third = (): unknown => second();
const second = (): unknown => first()[2];
const first = (): any => [1, "a", (): unknown => ({ deep: [third] })];
console.log(typeof third());

/* told:
the program: 0 goals, 0 proved
*/
