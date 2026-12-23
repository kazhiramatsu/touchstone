// no rule: 4:1, 5:1
// Stores into the prototypes that everything shares.
const f: any = JSON.parse("null");
Object.prototype.valueOf = f;
Array.prototype[1] = f;
