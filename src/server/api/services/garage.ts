import { count, eq } from "drizzle-orm";
import { z } from "zod";

import type { Db } from "~/server/db";
import { savedCars } from "~/server/db/schema";

export const saveCarInput = z.object({
	registration: z.string().min(1).max(8),
	makeSnapshot: z.string().nullish(),
	modelSnapshot: z.string().nullish(),
	yearSnapshot: z.number().int().nullish(),
	colourSnapshot: z.string().nullish(),
	selectedSpecId: z.number().int().positive().nullish(),
});

export const registrationInput = z.object({
	registration: z.string().min(1).max(8),
});

export type SaveCarInput = z.infer<typeof saveCarInput>;
export type RegistrationInput = z.infer<typeof registrationInput>;

export async function countSavedCars(db: Db, userId: string) {
	const [result] = await db
		.select({ value: count() })
		.from(savedCars)
		.where(eq(savedCars.clerkUserId, userId));

	return { count: result?.value ?? 0 };
}
