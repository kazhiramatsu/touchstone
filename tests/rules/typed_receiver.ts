// A typed array may arrive where an ordinary one was promised. Its missing methods throw.
class A { a = 1; }
const bytes: A[] = new Uint8Array(2) as any;
try { bytes.push(new A()); } catch (e) { console.log(e instanceof TypeError); }
try { bytes.pop(); } catch (e) { console.log(e instanceof TypeError); }
try { bytes.concat([new A()]); } catch (e) { console.log(e instanceof TypeError); }
