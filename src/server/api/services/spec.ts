import { TRPCError } from "@trpc/server";
import { and, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import { z } from "zod";

import type { Db } from "~/server/db";
import { vehicleSpecs } from "~/server/db/schema";

export const listByMakeAndYearInput = z.object({
	make: z.string().min(1),
	year: z.number().int().min(1900).max(2100),
});

export const specByIdInput = z.object({
	id: z.number().int().positive(),
});

export type ListByMakeAndYearInput = z.infer<typeof listByMakeAndYearInput>;
export type SpecByIdInput = z.infer<typeof specByIdInput>;

export function listSpecsByMakeAndYear(db: Db, input: ListByMakeAndYearInput) {
	return db
		.select()
		.from(vehicleSpecs)
		.where(
			and(
				// Compared with lower() rather than ilike, so a make containing % or _
				// stays a literal instead of a LIKE pattern.
				sql`lower(${vehicleSpecs.make}) = lower(${input.make})`,
				lte(vehicleSpecs.yearFrom, input.year),
				// A null yearTo means the trim is still in production.
				or(gte(vehicleSpecs.yearTo, input.year), isNull(vehicleSpecs.yearTo)),
			),
		);
}

export async function getSpecById(db: Db, input: SpecByIdInput) {
	const spec = await db.query.vehicleSpecs.findFirst({
		where: eq(vehicleSpecs.id, input.id),
	});

	if (!spec) {
		throw new TRPCError({ code: "NOT_FOUND", message: "Spec not found" });
	}

	return spec;
}
