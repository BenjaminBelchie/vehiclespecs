import { TRPCError } from "@trpc/server";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { MotApiError, type MotResponse } from "~/server/api/clients/mot";
import {
	getCachedMotHistory,
	type MotFetcher,
	motHistoryInput,
} from "~/server/api/services/mot";
import { motHistoryCache } from "~/server/db/schema";
import { createTestDb, resetTestDb, type TestDb } from "~~/support/db";

const REG = "AB12CDE";

function motResponse(overrides: Partial<MotResponse> = {}): MotResponse {
	return {
		registration: REG,
		make: "FORD",
		model: "Focus",
		hasOutstandingRecall: "No",
		motTests: [],
		...overrides,
	};
}

function fetcherReturning(response: MotResponse) {
	return vi.fn<MotFetcher>().mockResolvedValue(response);
}

function fetcherThrowing(error: unknown) {
	return vi.fn<MotFetcher>().mockRejectedValue(error);
}

async function seedCache(db: TestDb, tests: MotResponse, fetchedAt: Date) {
	await db.insert(motHistoryCache).values({
		registration: REG,
		tests,
		fetchedAt,
	});
}

function hoursAgo(hours: number) {
	return new Date(Date.now() - hours * 60 * 60 * 1000);
}

let db: TestDb;

beforeAll(async () => {
	db = await createTestDb();
});

beforeEach(async () => {
	await resetTestDb(db);
});

describe("motHistoryInput", () => {
	it("normalises the registration it hands to the service", () => {
		expect(motHistoryInput.parse({ registrationNumber: " ab12 cde " })).toEqual(
			{
				registrationNumber: REG,
			},
		);
	});

	it("accepts a spaced plate that is only too long before normalising", () => {
		expect(
			motHistoryInput.safeParse({ registrationNumber: "AB12 CDE" }).success,
		).toBe(true);
	});

	it("rejects a registration that is still too long once normalised", () => {
		expect(
			motHistoryInput.safeParse({ registrationNumber: "AB12 CDE 999" }).success,
		).toBe(false);
	});

	it("rejects a registration that is empty once normalised", () => {
		expect(
			motHistoryInput.safeParse({ registrationNumber: "   " }).success,
		).toBe(false);
	});
});

describe("getCachedMotHistory", () => {
	it("fetches and returns the history on a cache miss", async () => {
		const response = motResponse();
		const fetcher = fetcherReturning(response);

		await expect(
			getCachedMotHistory(db, { registrationNumber: REG }, fetcher),
		).resolves.toEqual(response);

		expect(fetcher).toHaveBeenCalledWith(REG);
	});

	it("stores the fetched history in the cache", async () => {
		const response = motResponse();

		await getCachedMotHistory(
			db,
			{ registrationNumber: REG },
			fetcherReturning(response),
		);

		const rows = await db.query.motHistoryCache.findMany();

		expect(rows).toHaveLength(1);
		expect(rows[0]?.registration).toBe(REG);
		expect(rows[0]?.tests).toEqual(response);
	});

	it("serves a fresh cache entry without calling the API", async () => {
		const cachedResponse = motResponse({ make: "CACHED" });
		await seedCache(db, cachedResponse, hoursAgo(1));
		const fetcher = fetcherReturning(motResponse({ make: "FRESH" }));

		await expect(
			getCachedMotHistory(db, { registrationNumber: REG }, fetcher),
		).resolves.toEqual(cachedResponse);

		expect(fetcher).not.toHaveBeenCalled();
	});

	it("refetches when the cache entry is older than 24 hours", async () => {
		await seedCache(db, motResponse({ make: "STALE" }), hoursAgo(25));
		const response = motResponse({ make: "FRESH" });

		await expect(
			getCachedMotHistory(
				db,
				{ registrationNumber: REG },
				fetcherReturning(response),
			),
		).resolves.toEqual(response);
	});

	it("updates the existing row rather than inserting a duplicate", async () => {
		const staleFetchedAt = hoursAgo(25);
		await seedCache(db, motResponse({ make: "STALE" }), staleFetchedAt);

		await getCachedMotHistory(
			db,
			{ registrationNumber: REG },
			fetcherReturning(motResponse({ make: "FRESH" })),
		);

		const rows = await db.query.motHistoryCache.findMany();

		expect(rows).toHaveLength(1);
		expect(rows[0]?.tests).toMatchObject({ make: "FRESH" });
		expect(rows[0]?.fetchedAt.getTime()).toBeGreaterThan(
			staleFetchedAt.getTime(),
		);
	});

	it("normalises whitespace and case before reading the cache", async () => {
		const cachedResponse = motResponse({ make: "CACHED" });
		await seedCache(db, cachedResponse, hoursAgo(1));
		const fetcher = fetcherReturning(motResponse());

		await expect(
			getCachedMotHistory(db, { registrationNumber: " ab12 cde " }, fetcher),
		).resolves.toEqual(cachedResponse);

		expect(fetcher).not.toHaveBeenCalled();
	});

	it("normalises the registration before fetching and storing", async () => {
		const fetcher = fetcherReturning(motResponse());

		await getCachedMotHistory(
			db,
			{ registrationNumber: " ab12 cde " },
			fetcher,
		);

		expect(fetcher).toHaveBeenCalledWith(REG);

		const rows = await db.query.motHistoryCache.findMany();

		expect(rows[0]?.registration).toBe(REG);
	});

	it("maps a 404 from the API to NOT_FOUND", async () => {
		const fetcher = fetcherThrowing(new MotApiError(404, "no history"));

		await expect(
			getCachedMotHistory(db, { registrationNumber: REG }, fetcher),
		).rejects.toMatchObject({ code: "NOT_FOUND", message: "no history" });
	});

	it("maps a 400 from the API to BAD_REQUEST", async () => {
		const fetcher = fetcherThrowing(new MotApiError(400, "bad reg"));

		await expect(
			getCachedMotHistory(db, { registrationNumber: REG }, fetcher),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});

	it("maps any other API error to INTERNAL_SERVER_ERROR", async () => {
		const fetcher = fetcherThrowing(new MotApiError(503, "unavailable"));

		await expect(
			getCachedMotHistory(db, { registrationNumber: REG }, fetcher),
		).rejects.toBeInstanceOf(TRPCError);
		await expect(
			getCachedMotHistory(db, { registrationNumber: REG }, fetcher),
		).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
	});

	it("rethrows errors that did not come from the MOT API", async () => {
		const failure = new Error("network down");
		const fetcher = fetcherThrowing(failure);

		await expect(
			getCachedMotHistory(db, { registrationNumber: REG }, fetcher),
		).rejects.toBe(failure);
	});

	it("does not cache anything when the fetch fails", async () => {
		const fetcher = fetcherThrowing(new MotApiError(404, "no history"));

		await expect(
			getCachedMotHistory(db, { registrationNumber: REG }, fetcher),
		).rejects.toThrow();

		await expect(db.query.motHistoryCache.findMany()).resolves.toEqual([]);
	});
});
