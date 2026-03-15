import { TRPCError } from "@trpc/server";
import { and, eq, gte, ilike, lte, or, isNull } from "drizzle-orm";
import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { vehicleSpecs } from "~/server/db/schema";

export const specRouter = createTRPCRouter({
	listByMakeAndYear: publicProcedure
		.input(
			z.object({
				make: z.string().min(1),
				year: z.number().int().min(1900).max(2100),
			}),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db
				.select()
				.from(vehicleSpecs)
				.where(
					and(
						ilike(vehicleSpecs.make, input.make),
						lte(vehicleSpecs.yearFrom, input.year),
						or(
							gte(vehicleSpecs.yearTo, input.year),
							isNull(vehicleSpecs.yearTo),
						),
					),
				);
		}),

	getById: publicProcedure
		.input(z.object({ id: z.number().int().positive() }))
		.query(async ({ ctx, input }) => {
			const spec = await ctx.db.query.vehicleSpecs.findFirst({
				where: eq(vehicleSpecs.id, input.id),
			});

			if (!spec) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Spec not found",
				});
			}

			return spec;
		}),
});
