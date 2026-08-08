import { daysUntil } from "~/lib/dates";

export type StatusVariant = "green" | "yellow" | "red";

const EXPIRING_SOON_DAYS = 30;

// A date already in the past is overdue, not merely due soon. Callers with no
// date recorded get green, since there is nothing to warn about.
function expiryVariant(date?: string | null): StatusVariant {
	const days = daysUntil(date);
	if (days === null) return "green";
	if (days < 0) return "red";
	return days <= EXPIRING_SOON_DAYS ? "yellow" : "green";
}

export function taxStatusVariant(
	taxStatus?: string | null,
	taxDueDate?: string | null,
): StatusVariant {
	if (taxStatus === "Taxed") {
		return expiryVariant(taxDueDate);
	}
	if (taxStatus === "SORN") {
		return "yellow";
	}
	return "red";
}

export function motStatusVariant(
	motStatus?: string | null,
	motExpiryDate?: string | null,
): StatusVariant {
	if (motStatus === "Valid") {
		return expiryVariant(motExpiryDate);
	}
	return "red";
}
