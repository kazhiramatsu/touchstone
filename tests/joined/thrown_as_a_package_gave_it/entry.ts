// in part: 4:1, 7:37
// as a library
// What a package gives as `unknown` may be thrown on. Whoever calls has all that has gone out in any case: nothing more is asked of it here.
import { fits, read, Torn } from "shelf";
interface Read { a?: string }
export function given(r: Read, key: Uint8Array): Uint8Array {
  if (!r.a) throw read<unknown>("", Torn, "");
  fits({ ...r }, []);
  return key;
}
