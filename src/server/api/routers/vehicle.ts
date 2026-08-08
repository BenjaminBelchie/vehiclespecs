import {
	compareVehicles,
	compareVehiclesInput,
	getCachedVehicle,
	vehicleLookupInput,
} from "~/server/api/services/vehicle";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

export const vehicleRouter = createTRPCRouter({
	lookup: publicProcedure
		.input(vehicleLookupInput)
		.query(({ ctx, input }) => getCachedVehicle(ctx.db, input)),

	compare: publicProcedure
		.input(compareVehiclesInput)
		.query(({ ctx, input }) => compareVehicles(ctx.db, input)),
});
