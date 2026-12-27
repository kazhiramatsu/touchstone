// open: parts.tsx:7:21, parts.tsx:8:21, parts.tsx:8:42, parts.tsx:8:57, parts.tsx:10:27, parts.tsx:10:75, parts.tsx:10:75
/** @jsx h */
/** @jsxFrag Whole */
// `<a b={c}>d</a>` is `h("a", { b: c }, "d")`: the function gets what stands there, and is asked for what it says it takes.
import { Group as Whole, make as h } from "./html.ts";
import { all, Row as Line } from "./parts.tsx";
const title = "entry", props = { one: 1, two: "2" }, on = 3 > 2, more = ["x", 2];

console.log(String(<a/>), String(<b one="1" two={2} three/>), String(<my-tag data-x="1" svg:y='2'></my-tag>));
console.log(String(<svg:rect {...props} two="t" {...{ one: "o", four: 4 }}/>));
// (the text between them, its lines trimmed and joined, and its characters by their names)
console.log(String(<p>
  two   words &amp; &#65;
    and "quotes" \n
  {title}{" "}
  {/* nothing */}
  <i>é&nbsp;</i> &lt;
</p>));
console.log(String(<><b title="a &quot;b&quot; \n" one=<i/>/>{on && <u>{on ? "on" : <s/>}</u>}</>));
// (functions of the program's, one of them under another name, one of an object's; and one that takes its parameter's type from there.
//  One function makes all: which properties go with which of these nobody knows in there, and so nobody knows it of theirs)
console.log(String(<Line size={1} act={(e) => e.toUpperCase()}>{1}{...more}</Line>), String(<all.Cell at={2}/>));
console.log(String(<a act={(e) => e + "!"} /* a word */ one={(1, 2)} // and another
>{(() => { const h = 1; return h + 1; })()}</a>));
// (the function is called something else here than in its module, where another thing has that name)
for (const make of ["no"]) console.log(String(<a>{make}</a>));
