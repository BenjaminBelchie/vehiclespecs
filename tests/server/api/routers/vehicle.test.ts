import {
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from "vitest";

import type { DvlaVehicle } from "~/server/api/clients/dvla";
import { dvlaCache } from "~/server/db/schema";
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
	// No responses queued: any real network attempt throws and fails the test.
	stubFetch();
});

afterEach(() => {
	vi.unstubAllGlobals();
});

async function seedFreshCache(vehicle: DvlaVehicle) {
	await db.insert(dvlaCache).values({
		registration: REG,
		make: vehicle.make ?? null,
		rawResponse: vehicle,
		fetchedAt: new Date(),
	});
}

describe("vehicle.lookup", () => {
	it("serves a fresh cache row from the context database", async () => {
		await seedFreshCache({ registrationNumber: REG, make: "FORD" });

		const vehicle = await callerFor(db).vehicle.lookup({
			registrationNumber: REG,
		});

		expect(vehicle).toEqual({ registrationNumber: REG, make: "FORD" });
	});

	it("normalises the registration before reading the cache", async () => {
		await seedFreshCache({ registrationNumber: REG, make: "FORD" });

		const vehicle = await callerFor(db).vehicle.lookup({
			registrationNumber: " ab12 cde ",
		});

		expect(vehicle.make).toBe("FORD");
	});

	it("does not require a signed-in user", async () => {
		await seedFreshCache({ registrationNumber: REG });

		await expect(
			callerFor(db, null).vehicle.lookup({ registrationNumber: REG }),
		).resolves.toBeDefined();
	});

	it("rejects a registration that is too long with a zod error", async () => {
		await expect(
			callerFor(db).vehicle.lookup({ registrationNumber: "ABCD123456" }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});
});

describe("vehicle.compare", () => {
	it("returns the same vehicle twice when compared with itself", async () => {
		await seedFreshCache({ registrationNumber: REG, make: "FORD" });

		const result = await callerFor(db).vehicle.compare({
			reg1: REG,
			reg2: " ab12 cde ",
		});

		expect(result.vehicle1).toEqual(result.vehicle2);
		expect(result.vehicle1.make).toBe("FORD");
	});
});
