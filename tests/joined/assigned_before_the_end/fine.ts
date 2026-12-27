export = { n: () => two() };
function two(): N { return 2; }
type N = number;
interface M { n: N }
