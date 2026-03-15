import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";

import {
	type DvlaVehicle,
	DvlaApiError,
	lookupVehicle,
} from "~/server/api/clients/dvla";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import type { db as dbInstance } from "~/server/db";
import { dvlaCache } from "~/server/db/schema";

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function normaliseReg(reg: string) {
	return reg.replaceAll(/\s/g, "").toUpperCase();
}

async function cachedLookup(
	db: typeof dbInstance,
	registrationNumber: string,
) {
	const reg = normaliseReg(registrationNumber);

	const cached = await db.query.dvlaCache.findFirst({
		where: eq(dvlaCache.registration, reg),
	});

	if (cached) {
		const age = Date.now() - cached.fetchedAt.getTime();
		if (age < CACHE_TTL_MS) {
			return cached.rawResponse as DvlaVehicle;
		}
	}

	let vehicle: DvlaVehicle;
	try {
		vehicle = await lookupVehicle(reg);
	} catch (error) {
		if (error instanceof DvlaApiError) {
			if (error.statusCode === 404) {
				throw new TRPCError({ code: "NOT_FOUND", message: error.message });
			}
			if (error.statusCode === 400) {
				throw new TRPCError({ code: "BAD_REQUEST", message: error.message });
			}
			throw new TRPCError({
				code: "INTERNAL_SERVER_ERROR",
				message: error.message,
			});
		}
		throw error;
	}

	await db
		.insert(dvlaCache)
		.values({
			registration: reg,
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
		})
		.onConflictDoUpdate({
			target: dvlaCache.registration,
			set: {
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
			},
		});

	return vehicle;
}

export const vehicleRouter = createTRPCRouter({
	lookup: publicProcedure
		.input(z.object({ registrationNumber: z.string().min(1).max(8) }))
		.query(async ({ ctx, input }) => {
			return cachedLookup(ctx.db, input.registrationNumber);
		}),

	compare: publicProcedure
		.input(
			z.object({
				reg1: z.string().min(1).max(8),
				reg2: z.string().min(1).max(8),
			}),
		)
		.query(async ({ ctx, input }) => {
			const [vehicle1, vehicle2] = await Promise.all([
				cachedLookup(ctx.db, input.reg1),
				cachedLookup(ctx.db, input.reg2),
			]);
			return { vehicle1, vehicle2 };
		}),
});
