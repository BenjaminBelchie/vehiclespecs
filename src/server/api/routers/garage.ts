import { and, count, desc, eq } from "drizzle-orm";

import { registrationInput, saveCarInput } from "~/server/api/services/garage";
import { authedProcedure, createTRPCRouter } from "~/server/api/trpc";
import { savedCars } from "~/server/db/schema";

export const garageRouter = createTRPCRouter({
	list: authedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.savedCars.findMany({
			where: eq(savedCars.clerkUserId, ctx.userId),
			orderBy: desc(savedCars.savedAt),
			with: { selectedSpec: true },
		});
	}),

	save: authedProcedure.input(saveCarInput).mutation(async ({ ctx, input }) => {
		const reg = input.registration.replaceAll(/\s/g, "").toUpperCase();

		await ctx.db
			.insert(savedCars)
			.values({
				clerkUserId: ctx.userId,
				registration: reg,
				makeSnapshot: input.makeSnapshot ?? null,
				modelSnapshot: input.modelSnapshot ?? null,
				yearSnapshot: input.yearSnapshot ?? null,
				colourSnapshot: input.colourSnapshot ?? null,
				selectedSpecId: input.selectedSpecId ?? null,
			})
			.onConflictDoNothing({
				target: [savedCars.clerkUserId, savedCars.registration],
			});

		return { saved: true };
	}),

	remove: authedProcedure
		.input(registrationInput)
		.mutation(async ({ ctx, input }) => {
			const reg = input.registration.replaceAll(/\s/g, "").toUpperCase();

			await ctx.db
				.delete(savedCars)
				.where(
					and(
						eq(savedCars.clerkUserId, ctx.userId),
						eq(savedCars.registration, reg),
					),
				);

			return { saved: false };
		}),

	isSaved: authedProcedure
		.input(registrationInput)
		.query(async ({ ctx, input }) => {
			const reg = input.registration.replaceAll(/\s/g, "").toUpperCase();

			const row = await ctx.db.query.savedCars.findFirst({
				where: and(
					eq(savedCars.clerkUserId, ctx.userId),
					eq(savedCars.registration, reg),
				),
				columns: { id: true },
			});

			return { saved: !!row };
		}),

	count: authedProcedure.query(async ({ ctx }) => {
		const [result] = await ctx.db
			.select({ value: count() })
			.from(savedCars)
			.where(eq(savedCars.clerkUserId, ctx.userId));

		return { count: result?.value ?? 0 };
	}),
});
