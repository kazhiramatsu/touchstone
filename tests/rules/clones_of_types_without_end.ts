// open: 5:14, 5:14, 5:14, 5:14, 5:14, 5:14, 5:22, 5:23, 6:5
// as a library
// Each part of the type is of another type: there is no end to looking whether they are all data, and none is needed.
export interface Deep<T> { of: T; more?: Deep<T[]> }
export const first = (x: Deep<string>): Deep<string> => structuredClone(x);
if (first({ of: "a", more: { of: ["b"] } }).of !== "a") throw new Error("not so");
