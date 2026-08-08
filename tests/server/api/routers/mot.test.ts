import {
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from "vitest";

import type { MotResponse } from "~/server/api/clients/mot";
import { motHistoryCache } from "~/server/db/schema";
import { callerFor } from "~~/support/caller";
import { createTestDb, resetTestDb, type TestDb } from "~~/support/db";
import { stubFetch } from "~~/support/fetch";

const REG = "AB12CDE";

let db: TestDb;

beforeAll(async () => {
	db = await createTestDb();
});

beforeEach(async () => {
	await resetTestDb(db);
	stubFetch();
});

afterEach(() => {
	vi.unstubAllGlobals();
});

async function seedFreshCache(tests: MotResponse) {
	await db.insert(motHistoryCache).values({
		registration: REG,
		tests,
		fetchedAt: new Date(),
	});
}

describe("mot.getHistory", () => {
	it("serves a fresh cache row from the context database", async () => {
		await seedFreshCache({
			registration: REG,
			make: "FORD",
			hasOutstandingRecall: "No",
			motTests: [],
		});

		const history = await callerFor(db).mot.getHistory({
			registrationNumber: REG,
		});

		expect(history.make).toBe("FORD");
		expect(history.hasOutstandingRecall).toBe("No");
	});

	it("normalises the registration before reading the cache", async () => {
		await seedFreshCache({
			registration: REG,
			hasOutstandingRecall: "No",
			motTests: [],
		});

		await expect(
			callerFor(db).mot.getHistory({ registrationNumber: "ab12 cde" }),
		).resolves.toBeDefined();
	});

	it("rejects a registration that is too long", async () => {
		await expect(
			callerFor(db).mot.getHistory({ registrationNumber: "ABCD123456" }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});
});
