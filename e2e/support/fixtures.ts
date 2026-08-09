import { test as base } from "@playwright/test";

import { createE2eDb, type E2eDb, truncateAll } from "./db";

export const test = base.extend<{ db: E2eDb }>({
	// biome-ignore lint/correctness/noEmptyPattern: Playwright fixtures require the first param even when this fixture depends on none.
	db: async ({}, use) => {
		const { client, db } = createE2eDb();
		await truncateAll(db);
		await use(db);
		await client.end();
	},
});

export { expect } from "@playwright/test";
