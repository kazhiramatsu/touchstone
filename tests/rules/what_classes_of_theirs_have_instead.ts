// open: 4:1, 4:57, 4:81, 4:82, 5:1, 5:66, 5:90, 5:91, 6:1, 6:70, 6:101, 6:102
// as a library
// A caller may extend a class that the module gives out, and have a field, an accessor or a static method of its own there. Not one that is private, nor anything else than its type says.
export class Field { readonly x: string | number = "a"; read(): number { return (this.x as string).length; } }
export class Accessor { get x(): string | number { return "a"; } read(): number { return (this.x as string).length; } }
export class Static { static make(): string | number { return "a"; } static read(): number { return (this.make() as string).length; } }
export class Private { private readonly x: string | number = "a"; read(): number { return (this.x as string).length; } }
export class Said { readonly x: string = "a"; read(): number { return this.x.length; } }
