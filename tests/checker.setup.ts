// Before the tests of checker.*.test.ts: every program that has not run yet runs under Node, with the checker as it is, and
// what it shows is kept.
import { held, keep } from "./held.ts";

export default function setup(): void { for (const h of held("rules", "open", "closed", "joined", "library", "forms")) keep(h); }
