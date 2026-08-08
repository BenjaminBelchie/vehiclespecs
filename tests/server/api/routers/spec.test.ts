import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { type NewVehicleSpec, vehicleSpecs } from "~/server/db/schema";
import { callerFor } from "~~/support/caller";
import { createTestDb, resetTestDb, type TestDb } from "~~/support/db";

let db: TestDb;

beforeAll(async () => {
	db = await createTestDb();
});

beforeEach(async () => {
	await resetTestDb(db);
});

async function seedSpec(overrides: Partial<NewVehicleSpec> = {}) {
	const [spec] = await db
		.insert(vehicleSpecs)
		.values({
			make: "FORD",
			model: "Focus",
			trimName: "ST-Line",
			yearFrom: 2018,
			yearTo: 2021,
			...overrides,
		})
		.returning({ id: vehicleSpecs.id });

	if (!spec) {
		throw new Error("failed to seed vehicle spec");
	}

	return spec.id;
}

describe("spec.listByMakeAndYear", () => {
	it("returns the matching trims", async () => {
		await seedSpec();
		await seedSpec({ trimName: "Titanium" });

		const specs = await callerFor(db).spec.listByMakeAndYear({
			make: "ford",
			year: 2019,
		});

		expect(specs.map((spec) => spec.trimName).sort()).toEqual([
			"ST-Line",
			"Titanium",
		]);
	});

	it("rejects a year outside the accepted range", async () => {
		await expect(
			callerFor(db).spec.listByMakeAndYear({ make: "FORD", year: 1800 }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});

	it("rejects an empty make", async () => {
		await expect(
			callerFor(db).spec.listByMakeAndYear({ make: "", year: 2019 }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});
});

describe("spec.getById", () => {
	it("returns the spec", async () => {
		const id = await seedSpec({ trimName: "Titanium" });

		const spec = await callerFor(db).spec.getById({ id });

		expect(spec.trimName).toBe("Titanium");
	});

	it("surfaces a missing spec as NOT_FOUND", async () => {
		await expect(callerFor(db).spec.getById({ id: 999 })).rejects.toMatchObject(
			{ code: "NOT_FOUND" },
		);
	});

	it("rejects a non-positive id", async () => {
		await expect(callerFor(db).spec.getById({ id: 0 })).rejects.toMatchObject({
			code: "BAD_REQUEST",
		});
	});
});
