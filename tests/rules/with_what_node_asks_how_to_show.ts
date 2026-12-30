// open: 8:38, 8:70, 10:40, 10:72
/// <reference types="node" />
// in part: 6:79
// `console.log` says a number for how deep it may go. Only who asks for all of it says null. The options and `inspect` are what Node's own types say.
import { inspect, type InspectOptions } from "node:util";
class Point { x = 1; [inspect.custom](depth: number, options: InspectOptions, show: typeof inspect): string { return depth.toFixed() + show(this.x, options); } }
console.log(new Point(), [new Point()]);
class Deep { x = 1; [inspect.custom](depth: number): string { return depth.toFixed(); } }
try { inspect(new Deep(), { depth: null }); } catch (e) { console.log(e instanceof TypeError); }
class Dumped { x = 1; [inspect.custom](depth: number): string { return depth.toFixed(); } }
try { console.dir(new Dumped(), { depth: null }); } catch (e) { console.log(e instanceof TypeError); }
