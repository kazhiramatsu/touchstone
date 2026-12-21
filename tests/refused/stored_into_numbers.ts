// no rule: 5:1, 6:1, 7:1, 8:1, 9:1
// An array of numbers keeps what is stored under a name that is no number's, and nobody says afterwards what that was.
class A { a: string = "a"; }
const bytes: any = new Uint8Array(2), k: any = JSON.parse('"mine"');
bytes[k] = new A();
bytes.other = new A();
bytes[undefined as any] = [1];
bytes[k] = JSON.parse("{}");
bytes.push = () => new A();
const x: any = bytes[k]; console.log(x, bytes.other.a);
