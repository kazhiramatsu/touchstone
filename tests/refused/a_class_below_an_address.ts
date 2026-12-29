// no rule: 3:17, 4:17
// Nobody knows here what a class below one of these does.
class U extends URL { more = 1; }
class P extends URLSearchParams { more = 1; }
console.log(new U("a:b").more, new P().more);
