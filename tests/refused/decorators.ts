// no rule: 4:1, 5:15, 6:17, 6:38, 6:75, 7:1, 7:51, 8:90, 9:52, 10:44, 11:52, 12:17, 13:45
// What decorators do that nothing here follows. (One of the class may put another in its place, and one that has a `bind` of its own is bound by that.)
const lost = (...xs: any[]): any => xs[0], none = (_v: any, _c: any): any => undefined, own: any = (_v: any, _c: any): any => undefined; own.bind = lost;
@((_c: any, _x: any): any => class { }) class Other { }
class Bound { @(({ own }).own) m(): void { } }
class Private { @none #m(): void { } @none get #a(): number { return 1; } @none accessor #b = 1; m(): void { this.#m(); lost(this.#a, this.#b); } }
@none class Named { static override name = "s"; } @none class Worked { static [lost("name")] = "s"; }
class Up { static d = none; } class Below extends Up { static t(): any { return class { @(super.d) m(): void { } }; } }
async function waits(): Promise<void> { class A { @(await lost(none)) m(): void { } } lost(A); }
function given(_x: any): void { class A { @(arguments[0]) m(): void { } } lost(A); }
class Asks { #d = none; t(): any { return class { @(this.#d) m(): void { } }; } }
class Theirs { @console.log m(): void { } } lost(Theirs);
const never = (): void => { class Given { m(@none _x: any): void { } } lost(Given); }; void never;
lost(Other, Bound, Private, Named, Worked, Below.t(), waits(), new Asks().t()); given(none);
export {};
