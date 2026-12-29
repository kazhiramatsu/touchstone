// open: 6:7, 8:7, 8:39
// in part: 6:27, 8:29
export {};
// Unless the program takes it away: then neither the class nor one below it has it.
class Day extends Date { }
const now: () => number = Date.now;
delete (Date as { now?: () => number }).now;
const later: () => number = Date.now, below: () => number = Day.now;
console.log(now() > 1, typeof later, typeof below);
