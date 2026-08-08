import { z } from "zod";

// Stored uppercased and unspaced, so "ab12 cde" and "AB12CDE" are the same car.
export function normaliseRegistration(registration: string) {
	return registration.replaceAll(/\s/g, "").toUpperCase();
}

// Length is checked after normalising, so a spaced-out plate isn't rejected for
// being too long.
export const registrationNumber = z
	.string()
	.transform(normaliseRegistration)
	.pipe(z.string().min(1).max(8));
