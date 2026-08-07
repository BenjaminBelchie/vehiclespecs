import { z } from "zod";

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
