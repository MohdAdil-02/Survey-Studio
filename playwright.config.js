import { defineConfig } from "@playwright/test";
const baseURL = process.env.SURVEY_URL || "http://127.0.0.1:5379";
export default defineConfig({
  testMatch: "survey.spec.js",
  workers: 2,
  timeout: 60000,
  expect: { timeout: 4000 },
  use: { baseURL, actionTimeout: 6000, viewport: { width: 1366, height: 910 } },
  globalSetup: process.env.SURVEY_URL ? undefined : "./test-server.js",
});
