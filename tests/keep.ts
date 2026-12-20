// Runs the programs that checker.test.ts asks about under Node, several at once, and keeps what they show, as checker.setup.ts
// does one after the other.    node tests/keep.ts
import { held, keep } from "./held.ts";
import { shared } from "./share.ts";

const all = held("rules", "open", "closed", "joined", "library", "forms");
await shared(all.length, (k) => { keep(all[k]!); });
