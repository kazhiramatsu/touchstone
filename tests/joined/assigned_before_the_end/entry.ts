// no rule: lib.ts:2:1
// TypeScript assigns when all else of the module has run, wherever `export =` is written.
import lib = require("./lib.ts");
import fine = require("./fine.ts");
console.log(lib.n, fine.n());
