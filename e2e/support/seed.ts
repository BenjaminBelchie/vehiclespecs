import type { DvlaVehicle } from "~/server/api/clients/dvla";
import type { MotResponse } from "~/server/api/clients/mot";
import { dvlaCache, motHistoryCache } from "~/server/db/schema";
import type { E2eDb } from "./db";

export async function seedDvlaCache(db: E2eDb, vehicle: DvlaVehicle) {
	await db.insert(dvlaCache).values({
		registration: vehicle.registrationNumber,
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
	});
}

export async function seedMotCache(
	db: E2eDb,
	registration: string,
	tests: MotResponse,
) {
	await db.insert(motHistoryCache).values({
		registration,
		tests,
		fetchedAt: new Date(),
	});
}
