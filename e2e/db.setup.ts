import { expect, test as setup } from "@playwright/test";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";

import { dvlaCache } from "~/server/db/schema";

import { REGS } from "./support/data";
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
	// The stub answers every unknown plate with VAUXHALL. That alone only
	// proves the stub was reached, so also confirm the cache write landed in
	// the e2e database rather than a stray server's dev database.
	await page.goto(`/vehicle?reg=${REGS.probe}`);

	await expect(page.getByRole("heading", { name: "VAUXHALL" })).toBeVisible();

	const { client, db } = createE2eDb();
	try {
		await expect
			.poll(async () => {
				const rows = await db
					.select()
					.from(dvlaCache)
					.where(eq(dvlaCache.registration, REGS.probe));
				return rows.length;
			})
			.toBe(1);
	} finally {
		await client.end();
	}
});
