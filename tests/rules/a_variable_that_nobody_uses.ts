// Nobody reads the one, and nobody gives anything to the other: what they hold is undefined, as their types say.
class A { one = 1; }
let unused: A | undefined;
function empty(): A | undefined {
  let never: A | undefined;
  return never;
}
console.log(empty());
