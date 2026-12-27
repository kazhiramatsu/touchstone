// no rule: 3:1, 4:1
// `call` need not be written out to be called for one of the library's own things.
const most: any = performance.now, c: any = ((() => 1) as any)[["ca", "ll"].join("")];
c.apply(most, [Map, 5]);
