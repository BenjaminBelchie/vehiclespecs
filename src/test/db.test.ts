import { beforeAll, beforeEach, expect, it } from "vitest";

import { savedCars } from "~/server/db/schema";
import { createTestDb, resetTestDb, type TestDb } from "~/test/db";

let db: TestDb;

beforeAll(async () => {
	db = await createTestDb();
});

beforeEach(async () => {
	await resetTestDb(db);
});

it("applies migrations and round-trips a saved car", async () => {
	await db
		.insert(savedCars)
		.values({ clerkUserId: "user_smoke", registration: "AB12CDE" });

	const rows = await db.query.savedCars.findMany();

	expect(rows).toHaveLength(1);
	expect(rows[0]?.registration).toBe("AB12CDE");
});

it("resets between tests", async () => {
	const rows = await db.query.savedCars.findMany();

	expect(rows).toHaveLength(0);
});
