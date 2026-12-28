// open: 5:56, 7:26, 7:66, 7:105, 8:6
// Code from outside may do `new` with what `bind` gives as well. Of a function of the library's it gets nothing that anyone here sees.
// @ts-ignore
import { each, anew } from "data:text/javascript,export const each = (f) => { f(1); }, anew = (C) => { new C(5); };";
const list: any = [], text: any = { toString() { const self: null = this; void self; return "s"; } };
each(list.push.bind(list)); each((list.push.bind as any)(list)); each(list.push.bind(list).bind(null)); anew((String as any).bind(null, text));
function Made(this: any, at: number): void { this.at = at; const self: typeof Made = new.target as any, who: null = this; void self; void who; }
anew(Made.bind(null as any).bind(null as any));
