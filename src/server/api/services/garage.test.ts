import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
	countSavedCars,
	isCarSaved,
	listSavedCars,
} from "~/server/api/services/garage";
import { savedCars, vehicleSpecs } from "~/server/db/schema";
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

describe("isCarSaved", () => {
	it("reports a saved car as saved", async () => {
		await db
			.insert(savedCars)
			.values({ clerkUserId: USER_A, registration: "AB12CDE" });

		await expect(
			isCarSaved(db, USER_A, { registration: "AB12CDE" }),
		).resolves.toEqual({ saved: true });
	});

	it("reports an unsaved car as not saved", async () => {
		await expect(
			isCarSaved(db, USER_A, { registration: "AB12CDE" }),
		).resolves.toEqual({ saved: false });
	});

	it("normalises whitespace and case before matching", async () => {
		await db
			.insert(savedCars)
			.values({ clerkUserId: USER_A, registration: "AB12CDE" });

		await expect(
			isCarSaved(db, USER_A, { registration: " ab12 cde " }),
		).resolves.toEqual({ saved: true });
	});

	it("does not see another user's saved car", async () => {
		await db
			.insert(savedCars)
			.values({ clerkUserId: USER_B, registration: "AB12CDE" });

		await expect(
			isCarSaved(db, USER_A, { registration: "AB12CDE" }),
		).resolves.toEqual({ saved: false });
	});
});

describe("listSavedCars", () => {
	it("returns an empty array for a user with no saved cars", async () => {
		await expect(listSavedCars(db, USER_A)).resolves.toEqual([]);
	});

	it("returns only the calling user's cars", async () => {
		await db.insert(savedCars).values([
			{ clerkUserId: USER_A, registration: "AB12CDE" },
			{ clerkUserId: USER_B, registration: "QQ99QQQ" },
		]);

		const rows = await listSavedCars(db, USER_A);

		expect(rows.map((row) => row.registration)).toEqual(["AB12CDE"]);
	});

	it("returns the most recently saved car first", async () => {
		await db.insert(savedCars).values([
			{
				clerkUserId: USER_A,
				registration: "OLD1AAA",
				savedAt: new Date("2024-01-01T00:00:00Z"),
			},
			{
				clerkUserId: USER_A,
				registration: "NEW1AAA",
				savedAt: new Date("2025-01-01T00:00:00Z"),
			},
		]);

		const rows = await listSavedCars(db, USER_A);

		expect(rows.map((row) => row.registration)).toEqual(["NEW1AAA", "OLD1AAA"]);
	});

	it("joins the selected spec when one is set", async () => {
		const [spec] = await db
			.insert(vehicleSpecs)
			.values({
				make: "FORD",
				model: "Focus",
				trimName: "ST-Line",
				yearFrom: 2018,
			})
			.returning({ id: vehicleSpecs.id });

		if (!spec) {
			throw new Error("failed to seed vehicle spec");
		}

		await db.insert(savedCars).values({
			clerkUserId: USER_A,
			registration: "AB12CDE",
			selectedSpecId: spec.id,
		});

		const rows = await listSavedCars(db, USER_A);

		expect(rows[0]?.selectedSpec?.trimName).toBe("ST-Line");
	});

	it("leaves the selected spec null when none is set", async () => {
		await db
			.insert(savedCars)
			.values({ clerkUserId: USER_A, registration: "AB12CDE" });

		const rows = await listSavedCars(db, USER_A);

		expect(rows[0]?.selectedSpec).toBeNull();
	});
});
