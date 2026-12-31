/// <reference types="node" />
// as a library
// Who only calls what is in the console hands it nothing that somebody else may change later, be it asked for before or taken out.
class Own { name = "own"; }
const own = new Own(), { warn } = console;
if (typeof console !== "undefined") console.log(own);
export const quiet = (): void => { warn(own); };
export const name = (): string => own.name;
console.log(name());
