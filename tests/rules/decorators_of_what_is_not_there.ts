// A decorator of a member that only the types have is gone at run time like the member. (It is an error to write one.)
let asked = 0;
const count = (_value: unknown, _context: unknown): void => { asked++; };
abstract class Said {
  // @ts-ignore
  @count abstract field: number | undefined;
  // @ts-ignore
  @count declare told: string | undefined;
  // @ts-ignore
  @count abstract accessor both: number;
  // @ts-ignore
  @count abstract get half(): number;
  // @ts-ignore
  @count static declare fixed: string;
  // @ts-ignore
  @count again(): string;
  again(x?: number): string { return `${x}`; }
}
const it: object = new (Said as any)(), text: string = (it as Said).again(), none: undefined = (Said as any).fixed;
void none; console.log(asked, text);
