// no rule: 5:1
/// <reference types="node" />
// The object that a module of Node's gives as its default is one that can be changed, and `new url.URL(…)` makes something else then.
import url from "node:url";
(url as any).URL = class { href = 5; };
const u = new url.URL("http://a/"), href: string = u.href;
console.log(href);
