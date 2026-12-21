// no rule: 5:1, 6:1
// Where no class of the web's is named, something from outside is asked for the methods of a body, of headers or of form
// data by the name alone, which has no rule for them.
const outside: any = JSON.parse("{}");
outside.get("a");
outside.set("a", "b");
