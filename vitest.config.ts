import { defineConfig } from "vitest/config";

// (the random programs of one test take seconds. Under a mutation run, which counts every branch, some take minutes)
export default defineConfig({ test: { include: ["tests/checker.*.test.ts"], globalSetup: ["tests/checker.setup.ts"], testTimeout: 600_000 } });
