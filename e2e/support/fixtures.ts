import { test as base } from "@playwright/test";

import { createE2eDb, type E2eDb, truncateAll } from "./db";

export const test = base.extend<{ db: E2eDb }>({
	// biome-ignore lint/correctness/noEmptyPattern: Playwright requires the first param to be a literal `{}` — a named or rest param fails at runtime ("First argument must use the object destructuring pattern").
	db: async ({}, use) => {
		const { client, db } = createE2eDb();
		try {
			await truncateAll(db);
			await use(db);
		} finally {
			await client.end();
		}
	},
});

export { expect } from "@playwright/test";
