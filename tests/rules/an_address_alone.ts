// An address that a function of Node's is given stays what it is, also where nobody says anything of what is searched for in it.
import { existsSync } from "node:fs";
const u = new URL("file:///nothing"), h: string = u.href; console.log(existsSync(u), h.length);
const again: string = u.href; console.log(again.length);
