import { x } from "./entry.ts";
// The export stands further down in this text than x does in entry.ts, which says nothing of what runs first: this
// module runs before entry.ts, which imports it, and x is not there yet. Where the modules are one text, this one stands
// before entry.ts as well. (The function puts the export below the place of x in entry.ts: what stands before a
// statement is not its part.)
function nothingButSomeLengthBeforeTheExportToPutItFurtherDownThanTheDeclarationOfXInTheModuleThatImportsThisOne(): void { }
export default x;
