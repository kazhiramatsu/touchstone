const cast = (x: string | number): string => x as string;
class Left { made = 1; #n = 1; get twice(): number { return this.#n * 2; } }
export const one = [cast, Left].length;
