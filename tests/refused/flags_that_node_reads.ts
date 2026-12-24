// no rule: 4:1, 5:1, 6:1
// What Node reads of `process` when it warns is not there before somebody says it: no object is stored there all the same.
const o: any = {};
(process as any).throwDeprecation = o;
(process as any).traceDeprecation = o;
(process as any).traceProcessWarnings = o;
export { };
