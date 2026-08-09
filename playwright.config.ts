import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

import { CLERK_STORAGE_STATE_PATH } from "./e2e/support/storage-state";

dotenv.config({ path: ".env.e2e", quiet: true });

const STUB_URL = "http://localhost:3002";

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: false,
	workers: 1,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? "list" : [["html", { open: "never" }]],
	use: {
		baseURL: "http://localhost:3001",
		trace: "on-first-retry",
	},
	projects: [
		{ name: "db-setup", testMatch: /db\.setup\.ts/ },
		{
			name: "clerk-setup",
			testMatch: /clerk\.setup\.ts/,
			use: { ...devices["Desktop Chrome"] },
			dependencies: ["db-setup"],
		},
		{
			// No clerk-setup dependency: a Clerk outage should fail only the
			// garage suite, not the whole run.
			name: "signed-out",
			testMatch: /(lookup|errors)\.spec\.ts/,
			use: { ...devices["Desktop Chrome"] },
			dependencies: ["db-setup"],
		},
		{
			name: "signed-in",
			testMatch: /garage\.spec\.ts/,
			use: {
				...devices["Desktop Chrome"],
				storageState: CLERK_STORAGE_STATE_PATH,
			},
			dependencies: ["db-setup", "clerk-setup"],
		},
	],
	webServer: [
		{
			// Never reused: it is stateless and starts instantly, and a reused
			// process would serve stale fixtures after an edit to this file.
			command: "tsx e2e/support/stub-server.ts",
			port: 3002,
			reuseExistingServer: false,
		},
		{
			command: "npm run build && npm run start -- --port 3001",
			port: 3001,
			reuseExistingServer: !process.env.CI,
			timeout: 180_000,
			// Next loads .env, not .env.e2e, and process.env wins over dotfiles —
			// so this is what actually points the app at the e2e database.
			env: {
				DATABASE_URL: process.env.E2E_DATABASE_URL ?? "",
				DVLA_API_BASE_URL: `${STUB_URL}/dvla`,
				DVLA_MOT_HISTORY_BASE_URL: `${STUB_URL}/mot`,
				DVLA_MOT_HISTORY_TOKEN_URL: `${STUB_URL}/token`,
				DVLA_API_KEY: "e2e",
				DVLA_MOT_HISTORY_CLIENT_ID: "e2e",
				DVLA_MOT_HISTORY_CLIENT_SECRET: "e2e",
				DVLA_MOT_HISTORY_API_KEY: "e2e",
				DVLA_MOT_HISTORY_SCOPE_URL: "https://e2e.invalid/.default",
				NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:
					process.env.CLERK_PUBLISHABLE_KEY ?? "",
				CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY ?? "",
			},
		},
	],
});
