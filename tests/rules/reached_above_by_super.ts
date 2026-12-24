// open: 5:31, 7:5, 9:14, 12:16, 12:33, 14:9, 14:13, 20:5, 22:14, 25:16, 25:31, 26:19
// What `super` reaches of the library's classes above the program's: a date's `valueOf` two classes down, which gives a
// number, and an error's `name` below TypeError, which is a text.
{
  class MyDate extends Date { tag = 1; }
  class Sub extends MyDate {
    f(): Sub {
      const r: unknown = super.valueOf();
      return r as Sub;
    }
  }
  function use(x: Sub) { return x.tag; }
  const s = new Sub(0);
  const v = s.f();
  console.log(typeof v, use(v));
}
{
  class A { a = 1; }
  class Wrong extends TypeError {
    n(): A {
      const r: unknown = super.name;
      return r as A;
    }
  }
  function use(x: A) { return x.a; }
  console.log(use(new Wrong("m").n()));
}
