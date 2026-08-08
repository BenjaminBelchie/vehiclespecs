import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";

import {
	DvlaApiError,
	type DvlaVehicle,
	lookupVehicle,
} from "~/server/api/clients/dvla";
import {
	normaliseRegistration,
	registrationNumber,
} from "~/server/api/services/registration";
import type { Db } from "~/server/db";
import { dvlaCache } from "~/server/db/schema";

export const vehicleLookupInput = z.object({
	registrationNumber,
});

export const compareVehiclesInput = z.object({
	reg1: registrationNumber,
	reg2: registrationNumber,
});

export type VehicleLookupInput = z.infer<typeof vehicleLookupInput>;
export type CompareVehiclesInput = z.infer<typeof compareVehiclesInput>;

export type VehicleFetcher = (registration: string) => Promise<DvlaVehicle>;

const CACHE_TTL_MS = 60 * 60 * 1000;

function toTRPCError(error: unknown) {
	if (!(error instanceof DvlaApiError)) {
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

// The queryable columns are flattened out of the response; rawResponse keeps the
// whole thing so new DVLA fields survive until they get a column.
function toCacheRow(vehicle: DvlaVehicle) {
	return {
		make: vehicle.make ?? null,
		colour: vehicle.colour ?? null,
		engineCapacity: vehicle.engineCapacity ?? null,
		yearOfManufacture: vehicle.yearOfManufacture ?? null,
		monthOfFirstRegistration: vehicle.monthOfFirstRegistration ?? null,
		taxDueDate: vehicle.taxDueDate ?? null,
		motExpiryDate: vehicle.motExpiryDate ?? null,
		co2Emissions: vehicle.co2Emissions ?? null,
		euroStatus: vehicle.euroStatus ?? null,
		typeApproval: vehicle.typeApproval ?? null,
		wheelplan: vehicle.wheelplan ?? null,
		revenueWeight: vehicle.revenueWeight ?? null,
		markedForExport: vehicle.markedForExport ?? false,
		rawResponse: vehicle,
		fetchedAt: new Date(),
	};
}

export async function getCachedVehicle(
	db: Db,
	input: VehicleLookupInput,
	fetchVehicle: VehicleFetcher = lookupVehicle,
): Promise<DvlaVehicle> {
	const registration = normaliseRegistration(input.registrationNumber);

	const cached = await db.query.dvlaCache.findFirst({
		where: eq(dvlaCache.registration, registration),
	});

	if (cached && Date.now() - cached.fetchedAt.getTime() < CACHE_TTL_MS) {
		return cached.rawResponse;
	}

	let vehicle: DvlaVehicle;
	try {
		vehicle = await fetchVehicle(registration);
	} catch (error) {
		throw toTRPCError(error);
	}

	const row = toCacheRow(vehicle);

	await db
		.insert(dvlaCache)
		.values({ registration, ...row })
		.onConflictDoUpdate({ target: dvlaCache.registration, set: row });

	return vehicle;
}

export async function compareVehicles(
	db: Db,
	input: CompareVehiclesInput,
	fetchVehicle: VehicleFetcher = lookupVehicle,
) {
	// Both lookups start before either can populate the cache, so comparing a
	// registration with itself would otherwise call DVLA twice for it.
	if (normaliseRegistration(input.reg1) === normaliseRegistration(input.reg2)) {
		const vehicle = await getCachedVehicle(
			db,
			{ registrationNumber: input.reg1 },
			fetchVehicle,
		);

		return { vehicle1: vehicle, vehicle2: vehicle };
	}

	const [vehicle1, vehicle2] = await Promise.all([
		getCachedVehicle(db, { registrationNumber: input.reg1 }, fetchVehicle),
		getCachedVehicle(db, { registrationNumber: input.reg2 }, fetchVehicle),
	]);

	return { vehicle1, vehicle2 };
}
