// no rule: 4:1
// Only one that exports something from another module is joined with that.
export const x: number = 1;
export { x as y } from "./a_module_that_exports_from_itself.ts";
