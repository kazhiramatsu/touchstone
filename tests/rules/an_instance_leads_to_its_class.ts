// open: 7:7, 7:24, 11:7, 11:27, 15:7, 15:24, 18:7, 18:22, 21:7, 21:23
// While a class is made, what is made of it may ask itself for the class, or be asked by another: what comes further down is not there yet.
export {};
const lost = (...xs: any[]): any => xs[0];

class Itself { static it = new Itself(); static count = 1; k: any; constructor() { this.k = (this as any).constructor.count; } }
const itself: number = Itself.it.k;

class Asking { v: any; constructor(a: ByAnother) { this.v = (a.constructor as any).count; } }
class ByAnother { static it = new ByAnother(); static count = 1; k: Asking; constructor() { this.k = new Asking(this); } }
const byAnother: number = ByAnother.it.k.v;

class Calling { v: any; constructor(a: ByCall) { this.v = a.m(); } }
class ByCall { static it = new ByCall(); static count = 1; k: Calling; constructor() { this.k = new Calling(this); } m(): any { return ByCall.count; } }
const byCall: number = ByCall.it.k.v;

class Cast { static it = new Cast(); static count = 1; k: any; constructor() { this.k = (this as any).m(); } m(): any { return Cast.count; } }
const cast: number = Cast.it.k;

class ByNew { static it = new ByNew(); static count = 1; k: any; constructor() { this.k = (new.target as any).count; } }
const byNew: number = ByNew.it.k;

// (nobody asks for anything here)
class Alone { static it = new Alone(); static count = 1; k: number; constructor() { this.k = 1; } }
const alone: number = Alone.it.k, count: number = Alone.count;
lost(itself, byAnother, byCall, cast, byNew, alone, count);
