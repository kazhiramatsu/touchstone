export class A { a = 1; }
export const f: (this: A) => void = function () {
  console.log("called");
};
