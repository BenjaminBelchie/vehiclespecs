import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { countSavedCars } from "~/server/api/services/garage";
import { savedCars } from "~/server/db/schema";
import { createTestDb, resetTestDb, type TestDb } from "~/test/db";

const USER_A = "user_aaa";
const USER_B = "user_bbb";

let db: TestDb;

beforeAll(async () => {
	db = await createTestDb();
});

beforeEach(async () => {
	await resetTestDb(db);
});

describe("countSavedCars", () => {
	it("returns zero when the user has saved nothing", async () => {
		await expect(countSavedCars(db, USER_A)).resolves.toEqual({ count: 0 });
	});

	it("counts only the calling user's cars", async () => {
		await db.insert(savedCars).values([
			{ clerkUserId: USER_A, registration: "AB12CDE" },
			{ clerkUserId: USER_A, registration: "XY34ZZZ" },
			{ clerkUserId: USER_B, registration: "QQ99QQQ" },
		]);

		await expect(countSavedCars(db, USER_A)).resolves.toEqual({ count: 2 });
	});
});
