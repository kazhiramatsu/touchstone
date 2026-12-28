// open: 4:11, 9:6, 10:6, 15:26
// The same as `arrays_behind_proxies`, where a proxy goes further than anybody follows it.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B();
const array: any = [1], proxy: any = new Proxy(array, {});
proxy.at = () => there;
used(array.at(0));
used(array.at);

// and a copy has what is no function
const plain: any = [1]; plain.map = 5;
const copy: any = structuredClone(plain);
if (copy.map === 5) used(there);
Object.keys(proxy);
