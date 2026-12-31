// in part: 4:1, 8:37
// as a library
// Where a class has code under `message`, whoever catches something may run it, and nothing else of the program.
import { fits, read, Torn } from "shelf";
interface Read { a?: string }
export class Told extends Error { override get message(): string { return "told"; } }
export function given(r: Read, key: Uint8Array): Uint8Array {
  if (!r.a) throw read<unknown>("", Torn, "");
  if (r.a === "b") throw new Told();
  fits({ ...r }, []);
  return key;
}
