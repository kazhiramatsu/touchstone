import { A, B, say } from "./plain.ts";
import add = require("./func.ts");
say("object");
export = { make: () => add(new A(), new A()), wrong: new B() as any as A };
