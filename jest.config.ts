import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  // .env.local is loaded by Next.js dev server; load it for tests too
  setupFiles: ["<rootDir>/jest.setup.ts"],
};

export default config;
