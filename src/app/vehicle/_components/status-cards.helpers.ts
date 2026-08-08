import { daysUntil } from "~/lib/dates";

export type StatusVariant = "green" | "yellow" | "red";

const EXPIRING_SOON_DAYS = 30;

function expiringSoon(date?: string | null) {
	const days = daysUntil(date);
	return days !== null && days <= EXPIRING_SOON_DAYS;
}

export function taxStatusVariant(
	taxStatus?: string | null,
	taxDueDate?: string | null,
): StatusVariant {
	if (taxStatus === "Taxed") {
		return expiringSoon(taxDueDate) ? "yellow" : "green";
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
		return expiringSoon(motExpiryDate) ? "yellow" : "green";
	}
	return "red";
}
