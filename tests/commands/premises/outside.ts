// Code that nobody knows calls it too, with whatever it likes.
declare function whoever(f: (x: string) => void): void;
const told = (x: string): void => { console.log(x.length); };
told("a"); whoever(told);
