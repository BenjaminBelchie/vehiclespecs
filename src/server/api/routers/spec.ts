import {
	getSpecById,
	listByMakeAndYearInput,
	listSpecsByMakeAndYear,
	specByIdInput,
} from "~/server/api/services/spec";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

export const specRouter = createTRPCRouter({
	listByMakeAndYear: publicProcedure
		.input(listByMakeAndYearInput)
		.query(({ ctx, input }) => listSpecsByMakeAndYear(ctx.db, input)),

	getById: publicProcedure
		.input(specByIdInput)
		.query(({ ctx, input }) => getSpecById(ctx.db, input)),
});
