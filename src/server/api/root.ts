import { garageRouter } from "~/server/api/routers/garage";
import { motRouter } from "~/server/api/routers/mot";
import { specRouter } from "~/server/api/routers/spec";
import { vehicleRouter } from "~/server/api/routers/vehicle";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

export const appRouter = createTRPCRouter({
	vehicle: vehicleRouter,
	spec: specRouter,
	garage: garageRouter,
	mot: motRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
