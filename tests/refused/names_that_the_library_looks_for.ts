// no rule: 4:1, 5:1, 6:1, 7:1, 8:1, 9:1, 10:1, 11:1, 12:1, 13:1, 14:1
// What the library looks for itself cannot be put where everything finds it, nor what stands under a name that nobody knows.
const all: any = Object.prototype, worked: string = ["wor", "ked"].join("");
all.value = 1;
all.then = 1;
all.done = 1;
all.exitCode = 1;
all.maxArrayLength = 1;
all.signal = 1;
all[worked] = 1;
all[0] = 1;
Object.defineProperty(all, "get", { get() { return 1; } });
Object.assign(all, { free: 1 });
(Map.prototype as any).size = 1;
