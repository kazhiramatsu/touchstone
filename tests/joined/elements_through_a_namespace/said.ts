// (this module is only there for an element, and says something when it runs)
console.log("said runs");
import { Element } from "./react.ts";
export const Said = (): Element => new Element("said");
