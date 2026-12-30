// open: 4:1
// as a library
// What is handed to a package has to be of the type that it declares, by whatever type the program has the function.
import { Queue } from "queue";
const q = new Queue<string>();
export function put(): number { (q as any).push(1); return q.size; }
put();
