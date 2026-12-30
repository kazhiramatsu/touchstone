// open: 4:28, 4:40, 4:63, 12:7, 12:25, 12:57, 12:75
// `this.constructor` is the class, unless the thing has got one of its own: that may lead back to it.
class Held { constructor() { this.constructor = () => this; const f = this.constructor; const it: any = f(); console.log(it.look()); } }
class Holds extends Held { code = "K"; look(): string { const x: string = this.code; return x; } }
console.log(new Holds().code);
class Plain { by: unknown; constructor() { this.constructor = Date; this.by = this.constructor; } }
class Below extends Plain { code = "L"; look(): string { const x: string = this.code; return x; } }
console.log(new Below().look());
class Other { other = 1; }
class Early { by: unknown; constructor() { this.by = this.constructor; } }
class Later extends Early { constructor() { super(); this.constructor = Other; } }
const f: typeof Other = new Later().by as typeof Other, g: typeof Other = new Later().constructor as typeof Other;
console.log(f === (Later as unknown), g === Other);
export { };
