// no rule: 5:27, 5:46, 7:27, 8:34, 8:48, 9:15
// What another part of the namespace exports, where Node's own translation, which leaves the bare name, does not throw but finds something else.
const from = 5;
namespace N { export const from: number = 1, name: number = 2, put: number = 3, kind: number = 4; export let kept: number = 5; }
namespace N { console.log(from); console.log(name); }                       // the module's, and a global
(globalThis as any).put = 6;
namespace N { console.log(put); }
namespace N { console.log(typeof kind, typeof (kind as unknown)); }         // (`typeof` throws nothing)
namespace N { kept = 6; }
namespace N { console.log(kind); console.log(kept + 1); }                   // (these throw)
export { };
