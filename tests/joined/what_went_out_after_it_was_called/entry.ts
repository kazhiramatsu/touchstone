// open: 5:1, 5:1, 5:1, 5:1, 5:1, 6:1, 6:1, 7:3, 7:39, 8:17, 9:9, 11:20, 11:55, 11:63, 15:1
// in part: 5:1, 11:31
// as a library
// A function that has got something in a list may go out later: what is asked of its calls has to hold where it was called as well.
import { fits, read, Slip, weigh, Wet } from "shelf";
export class Token extends Slip {
  encode(): Uint8Array { return weigh(this); }
  static decode(text: string): unknown {
    let header: {};
    let good: boolean;
    try { header = read(text, Wet, "no"); good = fits(header, []); } catch { return 1; }
    return good ? header : 2;
  }
}
new Token().encode();
Token.decode("a");
