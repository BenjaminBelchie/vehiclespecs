import {
	getCachedMotHistory,
	motHistoryInput,
} from "~/server/api/services/mot";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

export const motRouter = createTRPCRouter({
	getHistory: publicProcedure
		.input(motHistoryInput)
		.query(({ ctx, input }) => getCachedMotHistory(ctx.db, input)),
});
