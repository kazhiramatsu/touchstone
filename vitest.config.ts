import { defineConfig } from "vitest/config";

export default defineConfig({ test: { include: ["tests/checker.*.test.ts"], globalSetup: ["tests/checker.setup.ts"], testTimeout: 60_000 } });
