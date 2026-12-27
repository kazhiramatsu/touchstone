// first: 
// A method that throws whatever happens gives nothing back: there is nothing that its result could be wrong about.
abstract class N { abstract deepClone(): N; }
class S1 extends N { x = 1; deepClone(): N { throw new Error("no"); } }
class S2 extends N { deepClone(): N { return new S2(); } }
const l: N[] = [new S1(), new S2()];
for (const n of l) { try { const c: N = n.deepClone(); console.log(c); } catch { } }
export { };
