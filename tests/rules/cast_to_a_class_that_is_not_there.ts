// open: 6:13, 6:17, 6:60
// tested: 6:17; open: 6:13, 6:60
// No value is an instance of a class that is only declared: its test asks for nothing, and lets nothing through.
declare class Elsewhere { e: string; }
const value: any = { e: "e" };
try { const x = value as Elsewhere; console.log("through", x.e); }
catch (e) { console.log(e instanceof TypeError); }
