// open: 6:7, 7:13
// What extends a class is asked for the class, however alike another thing is.
class A { a = 1; }
interface More extends A { more?: number }
const like: any = { a: 1 }, it: any = new A();
const no: More = like, yes: More = it;
console.log(no.a, yes.a);
