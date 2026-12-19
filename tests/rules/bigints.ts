// open: 
// An operator gives a bigint where an operand is one.
const two: any = 2n, see = (x: any): void => { console.log(typeof x, String(x)); };
see(-two); see(~two); see(two * 3n); see(3n - two); see(two ** 2n); see(two << 1n);
let n: any = 2n; see(n++); see(n); see(--n); see(n); see(n += 1n); see(n); see(n ^= 1n); see(n);
let m: any = 2; see(m--); see(m); see(m &= 3); see(m);
console.log("a" + two, two + "a");
