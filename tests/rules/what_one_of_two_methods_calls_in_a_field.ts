// Which of the methods is called is not known before, and each calls what it finds in a field: what comes there is all that happens.
const show = (x: string): void => { if (x === undefined) console.log("nothing"); };
let seen = 0;
const counting = (): boolean => { seen++; return true; };
class Says { readonly says: () => boolean; constructor(says: () => boolean) { this.says = says; } tells(): boolean { const { says } = this; return says(); } }
class SaysTwice extends Says { tells(): boolean { const { says } = this; return says() && says(); } }
function told(xs: string[], by: Says): void { for (let i = 0; i < xs.length; i++) if (by.tells()) { const a: string = xs[i]; show(a); } }
told(["a", "b"], new Says(counting));
told(["a", "b"], new SaysTwice(counting));
console.log(seen);
export {};
