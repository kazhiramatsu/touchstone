// Nobody names a function: that is `React.createElement`, of a module of the program's here.
import * as React from "./react.ts";
import { Said } from "./said.ts";
console.log("entry runs");
function shown(e: { readonly text: string }): string { const Element = 1; return `${e.text} ${Element}`; }

console.log(shown(<a b="1">x<i/></a>), shown(<>{1}<b/></>), React.count());
for (const createElement of [1]) console.log(shown(<Said/>), createElement);
