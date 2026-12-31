// open: 4:14, 4:14, 4:23, 4:39
// as a library
// An array with a hole is no array of numbers for whoever is given it.
export const mapped = (): number[] => [1, , 3].map(() => 1);
export const whole = (): number[] => [1, undefined, 3].map(() => 1);
