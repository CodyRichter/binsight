import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices, type Project } from "@playwright/test";
import { signedInState } from "./e2e/owner";

const inCi = Boolean(process.env.CI);
// Not 8000 and 5173, so the tests run beside the development servers instead of reusing them.
const backendPort = "8100";
const appAddress = "http://localhost:5183";

const signedIn = { ...devices["Desktop Chrome"], storageState: signedInState };

export const projects: Project[] = [
  { name: "owner", testMatch: "auth.setup.ts", use: devices["Desktop Chrome"] },
  {
    name: "signed out",
    testMatch: "auth.spec.ts",
    use: devices["Desktop Chrome"],
    dependencies: ["owner"],
  },
  {
    name: "signed in",
    testIgnore: [
      "auth.setup.ts",
      "auth.spec.ts",
      "design.spec.ts",
      "designSpacing.spec.ts",
      "built.spec.ts",
      "look.spec.ts",
    ],
    use: signedIn,
    dependencies: ["owner"],
  },
  // Development builds only, so the container run leaves them out.
  {
    name: "design",
    testMatch: ["design.spec.ts", "designSpacing.spec.ts"],
    use: signedIn,
    dependencies: ["owner"],
  },
  { name: "look", testMatch: "look.spec.ts", use: signedIn, dependencies: ["owner"] },
];

export default defineConfig({
  testDir: "e2e",
  forbidOnly: inCi,
  // Piped output (an agent's) gets one character a test; failures print in full either way.
  reporter: inCi ? [["list"], ["html", { open: "never" }]] : process.stdout.isTTY ? "line" : "dot",
  use: { baseURL: appAddress },
  projects,
  webServer: [
    {
      command: `uv run --directory ../backend --locked uvicorn app.main:create_app --factory --port ${backendPort} --log-level warning`,
      url: `http://localhost:${backendPort}/api/health`,
      reuseExistingServer: false,
      env: {
        BINSIGHT_APP_ADDRESS: appAddress,
        // Every run starts from an empty data directory, as a fresh install does.
        BINSIGHT_DATA_DIRECTORY: mkdtempSync(join(tmpdir(), "binsight-e2e-")),
      },
    },
    {
      command: "npm run dev -- --port 5183 --strictPort",
      url: `${appAddress}/design`,
      reuseExistingServer: false,
      env: { BINSIGHT_BACKEND_PORT: backendPort },
    },
  ],
});
