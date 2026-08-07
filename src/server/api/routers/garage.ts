import { and, eq } from "drizzle-orm";

import {
	countSavedCars,
	isCarSaved,
	listSavedCars,
	registrationInput,
	saveCar,
	saveCarInput,
} from "~/server/api/services/garage";
import { authedProcedure, createTRPCRouter } from "~/server/api/trpc";
import { savedCars } from "~/server/db/schema";

export const garageRouter = createTRPCRouter({
	list: authedProcedure.query(({ ctx }) => listSavedCars(ctx.db, ctx.userId)),

	save: authedProcedure
		.input(saveCarInput)
		.mutation(({ ctx, input }) => saveCar(ctx.db, ctx.userId, input)),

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
		.query(({ ctx, input }) => isCarSaved(ctx.db, ctx.userId, input)),

	count: authedProcedure.query(({ ctx }) => countSavedCars(ctx.db, ctx.userId)),
});
