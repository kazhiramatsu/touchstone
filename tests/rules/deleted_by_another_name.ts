// open: 4:40, 5:14, 5:34, 7:7, 12:24
// `Reflect.deleteProperty` by another name deletes as well.
class A { tag = 2; a = 1; }
class B { tag: number | undefined = 1; b = 2; }
function use(x: A) { console.log(x.a); }

const del = Reflect.deleteProperty;
const b = new B();
del(b, "tag");

function check(x: A | B) {
  if (x.tag !== 1) use(x as A);
}
check(new A());
check(b);
