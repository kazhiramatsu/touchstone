// A module that is not read runs before this one and imports it: it may call the function before that has got its name.
import { first } from "./back.js";
export function named(): string { return named.text; }
named.text = "a";
console.log(first, named());
