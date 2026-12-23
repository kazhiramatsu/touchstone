// no rule: 4:17
// An enum is no class, and is read as the object that it is where a class extends it.
enum E { X }
class C extends (E as any) { }
new C();
