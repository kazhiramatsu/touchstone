// open: 4:1, 4:14, 4:36, 5:1, 7:40, 10:59, 10:116
// What `Reflect.construct` makes for another is no instance of the class whose constructor runs, and `new.target` is the other there.
class Other { other = 1; }
class Base { constructor() { const said: typeof Base = new.target; void said; } }
class Below extends Base { b = 1; }
new Below(); Reflect.construct(Base, []);
function Made(this: any): void { const said: typeof Made = new.target as any; void said; }
new (Made as any)();
Reflect.construct(Below as Function, [], Other); Reflect.construct(Made, [], Other);
class Asks { static made = 0; constructor() { const how = (): string => new.target === Asks ? "itself" : 5 as any, v: string = how(); void v; } }
new Asks();
