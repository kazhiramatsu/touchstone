// No type says here that `bind` is that of a function, and `new` of what it gives makes something all the same.
const f: any = function (this: any, at: number): void { this.at = at; }, bound: any = f.bind(null, 1);
const made: object = new bound(); void made;
