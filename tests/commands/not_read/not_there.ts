// A program with a module that is not there does not run.
import { nothing } from "./nowhere.ts";
console.log(nothing);
