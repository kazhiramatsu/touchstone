// no rule: 4:59, 5:60, 6:68, 7:62
// as a library
// What comes as `any` may be the class of what comes with a type.
export function stored(by: any, o: Date): number { return by.prototype.getTime = () => "a", o.getTime(); }
export function removed(by: any, o: Date): number { delete by.prototype.getTime; return o.getTime(); }
export function assigned(by: any, o: Date): number { Object.assign(by.prototype, { getTime: () => "a" }); return o.getTime(); }
export function held(by: any, o: Date): number { const its = by.prototype; its.getTime = () => "a"; return o.getTime(); }
