import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { savedCars } from "~/server/db/schema";
import { callerFor } from "~~/support/caller";
import { createTestDb, resetTestDb, type TestDb } from "~~/support/db";

const USER = "user_abc";
const OTHER_USER = "user_xyz";
const REG = "AB12CDE";

let db: TestDb;

beforeAll(async () => {
	db = await createTestDb();
});

beforeEach(async () => {
	await resetTestDb(db);
});

describe("authorisation", () => {
	it("rejects every garage procedure when the caller is signed out", async () => {
		const caller = callerFor(db, null);

		const calls: [string, () => Promise<unknown>][] = [
			["list", () => caller.garage.list()],
			["count", () => caller.garage.count()],
			["isSaved", () => caller.garage.isSaved({ registration: REG })],
			["save", () => caller.garage.save({ registration: REG })],
			["remove", () => caller.garage.remove({ registration: REG })],
		];

		for (const [name, call] of calls) {
			await expect(
				call(),
				`${name} should require a signed-in user`,
			).rejects.toMatchObject({
				code: "UNAUTHORIZED",
			});
		}
	});

	it("writes nothing when a signed-out caller attempts to save", async () => {
		const caller = callerFor(db, null);

		await expect(
			caller.garage.save({ registration: REG }),
		).rejects.toMatchObject({ code: "UNAUTHORIZED" });

		const rows = await db.select().from(savedCars);
		expect(rows).toEqual([]);
	});
});

describe("wiring", () => {
	it("saves against the caller's own user id", async () => {
		await callerFor(db, USER).garage.save({
			registration: " ab12 cde ",
			makeSnapshot: "FORD",
		});

		const rows = await db
			.select()
			.from(savedCars)
			.where(eq(savedCars.clerkUserId, USER));

		expect(rows).toHaveLength(1);
		expect(rows[0]?.registration).toBe(REG);
		expect(rows[0]?.makeSnapshot).toBe("FORD");
	});

	it("lists only the calling user's cars", async () => {
		await callerFor(db, USER).garage.save({ registration: REG });
		await callerFor(db, OTHER_USER).garage.save({ registration: "XY34FGH" });

		const cars = await callerFor(db, USER).garage.list();

		expect(cars).toHaveLength(1);
		expect(cars[0]?.registration).toBe(REG);
	});

	it("counts only the calling user's cars", async () => {
		await callerFor(db, USER).garage.save({ registration: REG });
		await callerFor(db, OTHER_USER).garage.save({ registration: "XY34FGH" });

		expect(await callerFor(db, USER).garage.count()).toEqual({ count: 1 });
	});

	it("reports another user's car as not saved", async () => {
		await callerFor(db, OTHER_USER).garage.save({ registration: REG });

		expect(
			await callerFor(db, USER).garage.isSaved({ registration: REG }),
		).toEqual({ saved: false });
	});

	it("removes only the calling user's car", async () => {
		await callerFor(db, USER).garage.save({ registration: REG });
		await callerFor(db, OTHER_USER).garage.save({ registration: REG });

		await callerFor(db, USER).garage.remove({ registration: REG });

		const rows = await db.select().from(savedCars);
		expect(rows).toHaveLength(1);
		expect(rows[0]?.clerkUserId).toBe(OTHER_USER);
	});

	it("rejects a registration that is too long once normalised", async () => {
		await expect(
			callerFor(db, USER).garage.save({ registration: "ABCD123456" }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});
});
