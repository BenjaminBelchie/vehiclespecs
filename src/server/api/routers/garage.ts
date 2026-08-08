import {
	countSavedCars,
	isCarSaved,
	listSavedCars,
	registrationInput,
	removeSavedCar,
	saveCar,
	saveCarInput,
} from "~/server/api/services/garage";
import { authedProcedure, createTRPCRouter } from "~/server/api/trpc";

export const garageRouter = createTRPCRouter({
	list: authedProcedure.query(({ ctx }) => listSavedCars(ctx.db, ctx.userId)),

	save: authedProcedure
		.input(saveCarInput)
		.mutation(({ ctx, input }) => saveCar(ctx.db, ctx.userId, input)),

	remove: authedProcedure
		.input(registrationInput)
		.mutation(({ ctx, input }) => removeSavedCar(ctx.db, ctx.userId, input)),

	isSaved: authedProcedure
		.input(registrationInput)
		.query(({ ctx, input }) => isCarSaved(ctx.db, ctx.userId, input)),

	count: authedProcedure.query(({ ctx }) => countSavedCars(ctx.db, ctx.userId)),
});
