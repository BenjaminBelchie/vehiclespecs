import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { DvlaApiError, type DvlaVehicle } from "~/server/api/clients/dvla";
import {
	compareVehicles,
	compareVehiclesInput,
	getCachedVehicle,
	type VehicleFetcher,
	vehicleLookupInput,
} from "~/server/api/services/vehicle";
import { dvlaCache } from "~/server/db/schema";
import { createTestDb, resetTestDb, type TestDb } from "~~/support/db";

const REG = "AB12CDE";

function dvlaVehicle(overrides: Partial<DvlaVehicle> = {}): DvlaVehicle {
	return {
		registrationNumber: REG,
		make: "FORD",
		colour: "Blue",
		yearOfManufacture: 2018,
		engineCapacity: 1499,
		co2Emissions: 120,
		markedForExport: false,
		...overrides,
	};
}

function fetcherReturning(...vehicles: DvlaVehicle[]) {
	const fetcher = vi.fn<VehicleFetcher>();
	for (const vehicle of vehicles) {
		fetcher.mockResolvedValueOnce(vehicle);
	}
	return fetcher;
}

function fetcherThrowing(error: unknown) {
	return vi.fn<VehicleFetcher>().mockRejectedValue(error);
}

async function seedCache(
	db: TestDb,
	vehicle: DvlaVehicle,
	fetchedAt: Date,
	registration = REG,
) {
	await db.insert(dvlaCache).values({
		registration,
		make: vehicle.make ?? null,
		rawResponse: vehicle,
		fetchedAt,
	});
}

function minutesAgo(minutes: number) {
	return new Date(Date.now() - minutes * 60 * 1000);
}

let db: TestDb;

beforeAll(async () => {
	db = await createTestDb();
});

beforeEach(async () => {
	await resetTestDb(db);
});

describe("vehicleLookupInput", () => {
	it("normalises the registration it hands to the service", () => {
		expect(
			vehicleLookupInput.parse({ registrationNumber: " ab12 cde " }),
		).toEqual({ registrationNumber: REG });
	});

	it("accepts a spaced plate that is only too long before normalising", () => {
		expect(
			vehicleLookupInput.safeParse({ registrationNumber: "AB12 CDE" }).success,
		).toBe(true);
	});

	it("rejects a registration that is empty once normalised", () => {
		expect(
			vehicleLookupInput.safeParse({ registrationNumber: "   " }).success,
		).toBe(false);
	});
});

describe("compareVehiclesInput", () => {
	it("normalises both registrations", () => {
		expect(
			compareVehiclesInput.parse({ reg1: " ab12 cde ", reg2: "xy34 zzz" }),
		).toEqual({ reg1: REG, reg2: "XY34ZZZ" });
	});

	it("rejects the pair when either registration is too long", () => {
		expect(
			compareVehiclesInput.safeParse({ reg1: REG, reg2: "AB12 CDE 999" })
				.success,
		).toBe(false);
	});
});

describe("getCachedVehicle", () => {
	it("fetches and returns the vehicle on a cache miss", async () => {
		const vehicle = dvlaVehicle();
		const fetcher = fetcherReturning(vehicle);

		await expect(
			getCachedVehicle(db, { registrationNumber: REG }, fetcher),
		).resolves.toEqual(vehicle);

		expect(fetcher).toHaveBeenCalledWith(REG);
	});

	it("flattens the queryable columns and keeps the raw response", async () => {
		const vehicle = dvlaVehicle();

		await getCachedVehicle(
			db,
			{ registrationNumber: REG },
			fetcherReturning(vehicle),
		);

		const rows = await db.query.dvlaCache.findMany();

		expect(rows).toHaveLength(1);
		expect(rows[0]).toMatchObject({
			registration: REG,
			make: "FORD",
			colour: "Blue",
			yearOfManufacture: 2018,
			engineCapacity: 1499,
			co2Emissions: 120,
			markedForExport: false,
		});
		expect(rows[0]?.rawResponse).toEqual(vehicle);
	});

	it("stores absent optional fields as null", async () => {
		const vehicle: DvlaVehicle = { registrationNumber: REG };

		await getCachedVehicle(
			db,
			{ registrationNumber: REG },
			fetcherReturning(vehicle),
		);

		const rows = await db.query.dvlaCache.findMany();

		expect(rows[0]?.make).toBeNull();
		expect(rows[0]?.colour).toBeNull();
		expect(rows[0]?.markedForExport).toBe(false);
	});

	it("serves a cache entry younger than an hour without calling the API", async () => {
		const cachedVehicle = dvlaVehicle({ make: "CACHED" });
		await seedCache(db, cachedVehicle, minutesAgo(30));
		const fetcher = fetcherReturning(dvlaVehicle({ make: "FRESH" }));

		await expect(
			getCachedVehicle(db, { registrationNumber: REG }, fetcher),
		).resolves.toEqual(cachedVehicle);

		expect(fetcher).not.toHaveBeenCalled();
	});

	it("refetches when the cache entry is older than an hour", async () => {
		await seedCache(db, dvlaVehicle({ make: "STALE" }), minutesAgo(61));
		const vehicle = dvlaVehicle({ make: "FRESH" });

		await expect(
			getCachedVehicle(
				db,
				{ registrationNumber: REG },
				fetcherReturning(vehicle),
			),
		).resolves.toEqual(vehicle);
	});

	it("updates the existing row rather than inserting a duplicate", async () => {
		const staleFetchedAt = minutesAgo(61);
		await seedCache(db, dvlaVehicle({ make: "STALE" }), staleFetchedAt);

		await getCachedVehicle(
			db,
			{ registrationNumber: REG },
			fetcherReturning(dvlaVehicle({ make: "FRESH" })),
		);

		const rows = await db.query.dvlaCache.findMany();

		expect(rows).toHaveLength(1);
		expect(rows[0]?.make).toBe("FRESH");
		expect(rows[0]?.fetchedAt.getTime()).toBeGreaterThan(
			staleFetchedAt.getTime(),
		);
	});

	it("normalises whitespace and case before reading the cache", async () => {
		const cachedVehicle = dvlaVehicle({ make: "CACHED" });
		await seedCache(db, cachedVehicle, minutesAgo(30));
		const fetcher = fetcherReturning(dvlaVehicle());

		await expect(
			getCachedVehicle(db, { registrationNumber: " ab12 cde " }, fetcher),
		).resolves.toEqual(cachedVehicle);

		expect(fetcher).not.toHaveBeenCalled();
	});

	it("normalises the registration before fetching and storing", async () => {
		const fetcher = fetcherReturning(dvlaVehicle());

		await getCachedVehicle(db, { registrationNumber: " ab12 cde " }, fetcher);

		expect(fetcher).toHaveBeenCalledWith(REG);

		const rows = await db.query.dvlaCache.findMany();

		expect(rows[0]?.registration).toBe(REG);
	});

	it("maps a 404 from the API to NOT_FOUND", async () => {
		const fetcher = fetcherThrowing(new DvlaApiError(404, "Vehicle not found"));

		await expect(
			getCachedVehicle(db, { registrationNumber: REG }, fetcher),
		).rejects.toMatchObject({
			code: "NOT_FOUND",
			message: "Vehicle not found",
		});
	});

	it("maps a 400 from the API to BAD_REQUEST", async () => {
		const fetcher = fetcherThrowing(new DvlaApiError(400, "Invalid reg"));

		await expect(
			getCachedVehicle(db, { registrationNumber: REG }, fetcher),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});

	it("maps any other API error to INTERNAL_SERVER_ERROR", async () => {
		const fetcher = fetcherThrowing(new DvlaApiError(503, "unavailable"));

		await expect(
			getCachedVehicle(db, { registrationNumber: REG }, fetcher),
		).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
	});

	it("rethrows errors that did not come from the DVLA API", async () => {
		const failure = new Error("network down");
		const fetcher = fetcherThrowing(failure);

		await expect(
			getCachedVehicle(db, { registrationNumber: REG }, fetcher),
		).rejects.toBe(failure);
	});

	it("does not cache anything when the fetch fails", async () => {
		const fetcher = fetcherThrowing(new DvlaApiError(404, "Vehicle not found"));

		await expect(
			getCachedVehicle(db, { registrationNumber: REG }, fetcher),
		).rejects.toThrow();

		await expect(db.query.dvlaCache.findMany()).resolves.toEqual([]);
	});
});

describe("compareVehicles", () => {
	it("returns both vehicles", async () => {
		const first = dvlaVehicle({ registrationNumber: REG });
		const second = dvlaVehicle({ registrationNumber: "XY34ZZZ", make: "AUDI" });
		const fetcher = fetcherReturning(first, second);

		await expect(
			compareVehicles(db, { reg1: REG, reg2: "XY34ZZZ" }, fetcher),
		).resolves.toEqual({ vehicle1: first, vehicle2: second });

		expect(fetcher).toHaveBeenCalledTimes(2);
	});

	it("caches both vehicles", async () => {
		const fetcher = fetcherReturning(
			dvlaVehicle(),
			dvlaVehicle({ registrationNumber: "XY34ZZZ", make: "AUDI" }),
		);

		await compareVehicles(db, { reg1: REG, reg2: "XY34ZZZ" }, fetcher);

		const rows = await db.query.dvlaCache.findMany();

		expect(rows.map((row) => row.registration).sort()).toEqual([
			REG,
			"XY34ZZZ",
		]);
	});

	it("only fetches the side that is not already cached", async () => {
		const cachedVehicle = dvlaVehicle({ make: "CACHED" });
		await seedCache(db, cachedVehicle, minutesAgo(30));
		const second = dvlaVehicle({ registrationNumber: "XY34ZZZ", make: "AUDI" });
		const fetcher = fetcherReturning(second);

		await expect(
			compareVehicles(db, { reg1: REG, reg2: "XY34ZZZ" }, fetcher),
		).resolves.toEqual({ vehicle1: cachedVehicle, vehicle2: second });

		expect(fetcher).toHaveBeenCalledTimes(1);
		expect(fetcher).toHaveBeenCalledWith("XY34ZZZ");
	});

	it("looks a registration up once when compared with itself", async () => {
		const vehicle = dvlaVehicle();
		const fetcher = fetcherReturning(vehicle);

		await expect(
			compareVehicles(db, { reg1: REG, reg2: " ab12 cde " }, fetcher),
		).resolves.toEqual({ vehicle1: vehicle, vehicle2: vehicle });

		expect(fetcher).toHaveBeenCalledTimes(1);
	});

	it("fails the comparison when either lookup fails", async () => {
		const fetcher = fetcherThrowing(new DvlaApiError(404, "Vehicle not found"));

		await expect(
			compareVehicles(db, { reg1: REG, reg2: "XY34ZZZ" }, fetcher),
		).rejects.toMatchObject({ code: "NOT_FOUND" });
	});
});
