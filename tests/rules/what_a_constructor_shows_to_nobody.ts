// A constructor may ask what it makes for its `constructor`, set the prototype that it has, define a value on it and take a stack for it: nobody sees it by
// that, so a class below has its fields before any code can look at them.
class Named extends Error { constructor(m: string) { super(m); this.name = this.constructor.name; } }
class Coded extends Named { code = "E"; get(): string { return this.code; } }
console.log(new Coded("a").get(), new Coded("b").name);
class Linked extends Error { constructor(m: string) { super(m); Object.setPrototypeOf(this, new.target.prototype); } }
class Links extends Linked { code = "F"; get(): string { return this.code; } }
console.log(new Links("a").get());
class Traced extends Error { constructor(m: string) { super(m); Error.captureStackTrace?.(this, this.constructor); } }
class Traces extends Traced { code = "G"; get(): string { return this.code; } }
console.log(new Traces("a").get());
class Defined { constructor() { Object.defineProperty(this, "kind", { value: this.constructor.name, enumerable: false }); } }
class Below extends Defined { code = "H"; get(): string { return this.code; } }
console.log(new Below().get());
class Kept { by: unknown; constructor() { this.by = (this as Kept).constructor; } }
class Keeps extends Kept { code = "I"; get(): string { return this.code; } }
console.log(new Keeps().get());
export { };
