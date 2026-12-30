// as a library
// `captureStackTrace` is read by way of a cast, and called as a value: without an object it throws.
export class Failure extends Error {
  readonly code: string = "failure";
  constructor(message?: string) {
    super(message);
    this.name = this.constructor.name;
    (Error as { captureStackTrace?: (of: object, from?: unknown) => void }).captureStackTrace?.(this, this.constructor);
  }
}
export const failed = (message: string): string => new Failure(message).code;
