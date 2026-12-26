// open: 5:1
// Behind a loop its question has got the answer no, unless a `break` has left it: the third is there after the one loop only.
class N { n = 1; }
function filled(n: number): N { const xs: N[] = []; let i = 1; i++; while (xs.length <= i) { xs.push(new N()); } return xs[i]; }
function left(n: number): N { const xs: N[] = []; let i = 1; i++; while (xs.length <= i) { if (n > 1) break; xs.push(new N()); } return xs[i]; }
console.log(filled(1) === undefined, left(1) === undefined, left(2) === undefined);
