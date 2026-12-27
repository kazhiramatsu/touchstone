// no rule: 5:19, 6:19, 7:19, 8:19, 9:19, 10:19, 11:19
// Of the library's classes that nobody has read only those have a rule that are named there and hold nothing that a rule asks for.
import { EventEmitter } from "node:events";
const mixed: any = EventEmitter;
{ class D extends mixed { } void D; }
{ class D extends RegExp { } void D; }
{ class D extends Array { } void D; }
{ class D extends Uint8Array { } void D; }
{ class D extends Object { } void D; }
{ class D extends ArrayBuffer { } void D; }
{ class D extends SharedArrayBuffer { } void D; }
