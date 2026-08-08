import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
	getSpecById,
	listSpecsByMakeAndYear,
} from "~/server/api/services/spec";
import { type NewVehicleSpec, vehicleSpecs } from "~/server/db/schema";
import { createTestDb, resetTestDb, type TestDb } from "~~/support/db";

let db: TestDb;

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

beforeAll(async () => {
	db = await createTestDb();
});

beforeEach(async () => {
	await resetTestDb(db);
});

describe("listSpecsByMakeAndYear", () => {
	it("returns an empty array when nothing matches", async () => {
		await expect(
			listSpecsByMakeAndYear(db, { make: "FORD", year: 2019 }),
		).resolves.toEqual([]);
	});

	it("returns a spec whose year range covers the year", async () => {
		await seedSpec();

		const rows = await listSpecsByMakeAndYear(db, { make: "FORD", year: 2019 });

		expect(rows.map((row) => row.trimName)).toEqual(["ST-Line"]);
	});

	it("includes the boundary years of the range", async () => {
		await seedSpec();

		await expect(
			listSpecsByMakeAndYear(db, { make: "FORD", year: 2018 }),
		).resolves.toHaveLength(1);
		await expect(
			listSpecsByMakeAndYear(db, { make: "FORD", year: 2021 }),
		).resolves.toHaveLength(1);
	});

	it("excludes a spec that ended before the year", async () => {
		await seedSpec();

		await expect(
			listSpecsByMakeAndYear(db, { make: "FORD", year: 2022 }),
		).resolves.toEqual([]);
	});

	it("excludes a spec that started after the year", async () => {
		await seedSpec();

		await expect(
			listSpecsByMakeAndYear(db, { make: "FORD", year: 2017 }),
		).resolves.toEqual([]);
	});

	it("includes a spec still in production, with no end year", async () => {
		await seedSpec({ trimName: "Active", yearTo: null });

		const rows = await listSpecsByMakeAndYear(db, { make: "FORD", year: 2030 });

		expect(rows.map((row) => row.trimName)).toEqual(["Active"]);
	});

	it("matches the make case-insensitively", async () => {
		await seedSpec();

		await expect(
			listSpecsByMakeAndYear(db, { make: "ford", year: 2019 }),
		).resolves.toHaveLength(1);
	});

	it("treats LIKE metacharacters in the make as literals", async () => {
		await seedSpec();

		await expect(
			listSpecsByMakeAndYear(db, { make: "%", year: 2019 }),
		).resolves.toEqual([]);
		await expect(
			listSpecsByMakeAndYear(db, { make: "FOR_", year: 2019 }),
		).resolves.toEqual([]);
	});

	it("excludes other makes", async () => {
		await seedSpec({ make: "VAUXHALL" });

		await expect(
			listSpecsByMakeAndYear(db, { make: "FORD", year: 2019 }),
		).resolves.toEqual([]);
	});

	it("returns every matching trim", async () => {
		await seedSpec({ trimName: "ST-Line" });
		await seedSpec({ trimName: "Titanium" });

		const rows = await listSpecsByMakeAndYear(db, { make: "FORD", year: 2019 });

		expect(rows.map((row) => row.trimName).sort()).toEqual([
			"ST-Line",
			"Titanium",
		]);
	});
});

describe("getSpecById", () => {
	it("returns the spec", async () => {
		const id = await seedSpec();

		const spec = await getSpecById(db, { id });

		expect(spec.trimName).toBe("ST-Line");
	});

	it("throws NOT_FOUND when no spec has that id", async () => {
		await expect(getSpecById(db, { id: 404 })).rejects.toMatchObject({
			code: "NOT_FOUND",
			message: "Spec not found",
		});
	});
});
