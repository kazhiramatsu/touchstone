import { A } from "./class.ts";
export function a(x: any): A { return x; }
export default (x: any): A => x;
// (nobody gets this one)
export function not(x: any): A { return x; }
