// What a class or an instance is given in its beginning it has from then on, whatever stands around the target of the assignment.
class Made {
  static { ((this as any)["shared"]) = "s"; (this as any).kept! = 1; ((this as any).last as any) = true; }
  own: string; more: number; less: boolean;
  constructor() { (this.own) = "o"; (this.more as any) = 1; (this.less! = false); }
}
const shared: string = (Made as any).shared, kept: number = (Made as any).kept, last: boolean = (Made as any).last;
const it = new Made(), own: string = it.own, more: number = it.more, less: boolean = it.less;
console.log(shared, kept, last, own, more, less);
