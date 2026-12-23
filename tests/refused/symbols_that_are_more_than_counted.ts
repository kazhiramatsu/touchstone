// no rule: 4:13, 5:2, 7:2
// (each of these gets hold of the symbols, or of the array that they stand in)
const all: any[] = [];
all.push(...Object.getOwnPropertySymbols(Map.prototype));
(Object.getOwnPropertySymbols(Map.prototype) as any).size;
const counted = Object.getOwnPropertySymbols({}).length; console.log(counted);
(Object.getOwnPropertySymbols(Map.prototype) as any).length = 0;
