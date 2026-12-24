// open: 4:7, 6:7, 6:7
// A typed array may arrive where an ordinary one was promised. Its missing methods throw, and nothing comes of them.
class A { a = 1; }
const bytes: A[] = new Uint8Array(2) as any, same: any = bytes;
let x: A | undefined;
try { bytes.push(new A()); } catch (e) { console.log(e instanceof TypeError); }
try { x = same.push(new A()); } catch (e) { console.log(e instanceof TypeError); }
try { x = same.pop(); } catch (e) { console.log(e instanceof TypeError); }
try { x = same.concat([new A()]); } catch (e) { console.log(e instanceof TypeError); }
console.log(x);
