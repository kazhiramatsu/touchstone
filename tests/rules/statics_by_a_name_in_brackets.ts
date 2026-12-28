// open: 6:15, 7:9, 7:31, 7:53, 8:53, 9:9, 10:17, 11:9, 11:33
// A class that is asked for one of its own names while it is made may be asked for that in brackets too.
const lost = (...xs: any[]): any => xs[0];
class Before { static a = 1; static b: number = (this as any)["a"]; static c = 2; }
{ const v0: number = Before.a, v1: number = Before.b, v2: number = Before.c; lost(v0, v1, v2); }
class After { static b: number = (this as any)["c"]; static c = 2; static d = 3; }
{ const v0: number = After.b, v1: number = After.c, v2: number = After.d; lost(v0, v1, v2); }
class Stored { static { (this as any)["c"] = "s"; } static c = 2; static d = 3; }
{ const v0: number = Stored.c, v1: number = Stored.d; lost(v0, v1); }
class Unknown { static b: number = (this as any)[lost("c")]; static c = 2; }
{ const v0: number = Unknown.b, v1: number = Unknown.c; lost(v0, v1); }
export {};
