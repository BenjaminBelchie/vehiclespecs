import { test as setup } from "@playwright/test";
import { migrate } from "drizzle-orm/postgres-js/migrator";

import { createDatabaseIfMissing, createE2eDb } from "./support/db";

setup("create and migrate the e2e database", async () => {
	setup.setTimeout(120_000);

	await createDatabaseIfMissing();

	const { client, db } = createE2eDb();
	try {
		await migrate(db, { migrationsFolder: "drizzle" });
	} finally {
		await client.end();
	}
});
