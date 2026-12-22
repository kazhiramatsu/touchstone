// Whoever imports this has a process that stays small. Many tests run at once, and each needs a hundred megabytes or two:
// left to itself, Node lets a process grow to seven hundred and more before it looks for what nobody needs any more.
import { setFlagsFromString } from "node:v8";

setFlagsFromString("--heap-growing-percent=50");
