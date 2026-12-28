// open: 4:28, 5:36, 6:7, 6:42
// Under a name that an enum has there may be an accessor, which is asked each time.
enum Way { up = "u", down = "d" }
const asked = { n: 0, get [Way.down](): string | undefined { return this.n++ ? undefined : "d"; } };
if (asked.d !== undefined) { const d: string = asked.d; console.log(d); }
const all: typeof Way = Way; console.log(all.up);
export {};
