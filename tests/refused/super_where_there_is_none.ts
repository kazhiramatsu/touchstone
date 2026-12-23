// no rule: 3:41, 4:35
// No engine runs `super` in a function that is no method. (TypeScript says so too, but this checker answers for what it is given.)
function reads(this: any): any { return super.x; }
function stores(this: any): any { super.x = 1; }
reads(); stores();
