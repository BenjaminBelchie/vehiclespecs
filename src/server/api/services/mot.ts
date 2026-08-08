import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";

import {
	getMotHistory,
	MotApiError,
	type MotResponse,
} from "~/server/api/clients/mot";
import type { Db } from "~/server/db";
import { type MotHistoryCache, motHistoryCache } from "~/server/db/schema";

export const motHistoryInput = z.object({
	registrationNumber: z.string().min(1).max(8),
});

export type MotHistoryInput = z.infer<typeof motHistoryInput>;

export type MotFetcher = (registration: string) => Promise<MotResponse>;

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

// Stored uppercased and unspaced, so "ab12 cde" and "AB12CDE" are the same car.
function normaliseRegistration(registration: string) {
	return registration.replaceAll(/\s/g, "").toUpperCase();
}

function toTRPCError(error: unknown) {
	if (!(error instanceof MotApiError)) {
		return error;
	}

	if (error.statusCode === 404) {
		return new TRPCError({ code: "NOT_FOUND", message: error.message });
	}
	if (error.statusCode === 400) {
		return new TRPCError({ code: "BAD_REQUEST", message: error.message });
	}
	return new TRPCError({
		code: "INTERNAL_SERVER_ERROR",
		message: error.message,
	});
}

export async function getCachedMotHistory(
	db: Db,
	input: MotHistoryInput,
	fetchMotHistory: MotFetcher = getMotHistory,
): Promise<MotResponse> {
	const registration = normaliseRegistration(input.registrationNumber);

	const cached = await db.query.motHistoryCache.findFirst({
		where: eq(motHistoryCache.registration, registration),
	});

	if (cached && Date.now() - cached.fetchedAt.getTime() < CACHE_TTL_MS) {
		return cached.tests as unknown as MotResponse;
	}

	let motData: MotResponse;
	try {
		motData = await fetchMotHistory(registration);
	} catch (error) {
		throw toTRPCError(error);
	}

	// The tests column is typed as MotTest[], but we store the whole MotResponse so
	// the vehicle metadata is preserved too — jsonb round-trips it faithfully.
	const tests = motData as unknown as MotHistoryCache["tests"];
	const fetchedAt = new Date();

	await db
		.insert(motHistoryCache)
		.values({ registration, tests, fetchedAt })
		.onConflictDoUpdate({
			target: motHistoryCache.registration,
			set: { tests, fetchedAt },
		});

	return motData;
}
