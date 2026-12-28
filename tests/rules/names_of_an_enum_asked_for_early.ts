// open: 4:7, 6:7
// Nothing runs before the statement of the enum but what asks for it: it is undefined there.
export {};
const before = Before;
enum Before { a }
const was: typeof Before = before; console.log(was);
