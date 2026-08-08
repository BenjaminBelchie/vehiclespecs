import { and, count, desc, eq } from "drizzle-orm";
import { z } from "zod";

import {
	normaliseRegistration,
	registrationNumber,
} from "~/server/api/services/registration";
import type { Db } from "~/server/db";
import { savedCars } from "~/server/db/schema";

export const saveCarInput = z.object({
	registration: registrationNumber,
	makeSnapshot: z.string().nullish(),
	modelSnapshot: z.string().nullish(),
	yearSnapshot: z.number().int().nullish(),
	colourSnapshot: z.string().nullish(),
	selectedSpecId: z.number().int().positive().nullish(),
});

export const registrationInput = z.object({
	registration: registrationNumber,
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

export async function isCarSaved(
	db: Db,
	userId: string,
	input: RegistrationInput,
) {
	const registration = normaliseRegistration(input.registration);

	const row = await db.query.savedCars.findFirst({
		where: and(
			eq(savedCars.clerkUserId, userId),
			eq(savedCars.registration, registration),
		),
		columns: { id: true },
	});

	return { saved: !!row };
}

export async function listSavedCars(db: Db, userId: string) {
	return db.query.savedCars.findMany({
		where: eq(savedCars.clerkUserId, userId),
		orderBy: desc(savedCars.savedAt),
		with: { selectedSpec: true },
	});
}

export async function saveCar(db: Db, userId: string, input: SaveCarInput) {
	const registration = normaliseRegistration(input.registration);

	await db
		.insert(savedCars)
		.values({
			clerkUserId: userId,
			registration,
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
}

export async function removeSavedCar(
	db: Db,
	userId: string,
	input: RegistrationInput,
) {
	const registration = normaliseRegistration(input.registration);

	await db
		.delete(savedCars)
		.where(
			and(
				eq(savedCars.clerkUserId, userId),
				eq(savedCars.registration, registration),
			),
		);

	return { saved: false };
}
