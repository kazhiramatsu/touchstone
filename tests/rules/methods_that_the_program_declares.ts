// open: 4:1, 4:1, 4:54, 4:54, 4:55
// as a library
// A type of the program's own that has a method by the name of one of the library's says nothing of what that does.
export function sent(p: unknown): undefined { return (p as { postMessage(): unknown }).postMessage() as undefined; }
