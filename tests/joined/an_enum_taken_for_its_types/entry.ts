// open: asks.ts:7:22, asks.ts:7:23, entry.ts:5:65, entry.ts:5:112, entry.ts:6:18, entry.ts:6:29
// A module takes the enum for its types alone and names its members there: they are asked for, whatever the enum is called in the one text.
import { Kind } from "./kinds.ts";
import { least, Short, type Few, type Long } from "./asks.ts";
const all: Kind[] = [Kind.A, Kind.D], few: Few = all[0] as any, long: Long = { name: 1, long: Kind.C } as any, longer: Long = { name: "n", long: all[1] } as any;
console.log(few, long.name, longer.long, least(all[1] as any), least(Kind.B), new Short().name);
