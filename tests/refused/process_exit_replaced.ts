// no rule: 4:1, 5:1, 6:1, 7:1, 8:1, 9:1, 10:1, 11:1
// Replacing `process.exit`, `process.abort`, `process.reallyExit`, `process.kill`, or `Buffer.compare`
// mutates one of the library's own things and is refused instead of assuming the original behavior.
process.exit = (() => 42) as never;
Object.defineProperty(process, "exit", { value: () => 42 });
Reflect.set(process, "exit", () => 42);
Object.assign(process, { exit: () => 42 });
(process as any).abort = () => 42;
(process as any).reallyExit = () => 42;
(process as any).kill = () => false;
(Buffer as any).compare = () => 99;
process.exit(0);
