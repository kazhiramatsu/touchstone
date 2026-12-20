export class A { a: string = "a"; }
export class B { b: string = "b"; }
class Base { who(): any { return new A(); } }
export class Logger extends Base { override who(): any { return new B(); } }
export const logger: any = new Logger();
export function who(this: any): any { return this.logger.who(); }
export function plain(): string { return (function (this: any): string { return typeof this; })(); }
export const arrow = (): string => typeof logger;
