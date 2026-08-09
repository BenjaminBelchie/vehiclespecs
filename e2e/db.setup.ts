import { expect, test as setup } from "@playwright/test";
import { migrate } from "drizzle-orm/postgres-js/migrator";

import {
	createDatabaseIfMissing,
	createE2eDb,
	truncateAll,
} from "./support/db";

setup.describe.configure({ mode: "serial" });

setup("create and migrate the e2e database", async () => {
	setup.setTimeout(120_000);

	await createDatabaseIfMissing();

	const { client, db } = createE2eDb();
	try {
		await migrate(db, { migrationsFolder: "drizzle" });
		// Otherwise a cached DVLA/MOT response from a previous run can survive
		// into this one and mask a broken webServer config in the probe below.
		await truncateAll(db);
	} finally {
		await client.end();
	}
});

setup("verify the app under test is the e2e app", async ({ page }) => {
	// The stub answers every unknown plate with VAUXHALL, and the lookup has
	// to write through to the e2e database to get here. A stray server on
	// 3001 pointed at the real .env would fail both halves.
	await page.goto("/vehicle?reg=PROBE01");

	await expect(page.getByRole("heading", { name: "VAUXHALL" })).toBeVisible();
});
