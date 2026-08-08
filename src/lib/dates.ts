function parseDate(value: string) {
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

// "2025-02" → "Feb 2025". A day is appended because Date cannot parse YYYY-MM
// reliably across engines — but that also means V8's lenient legacy parser
// accepts some malformed input as a date instead of echoing it back.
export function formatMonthYear(value?: string | null): string | null {
	if (!value) return null;
	const date = parseDate(`${value}-01`);
	if (!date) return value;
	return date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

// "2025-02-03" → "3 Feb 2025"
export function formatShortDate(value?: string | null): string | null {
	if (!value) return null;
	const date = parseDate(value);
	if (!date) return value;
	return date.toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
}

// 11th, 12th and 13th break the day % 10 rule.
const ORDINAL_EXCEPTIONS = new Set([11, 12, 13]);

function ordinalSuffix(day: number) {
	if (ORDINAL_EXCEPTIONS.has(day)) return "th";
	if (day % 10 === 1) return "st";
	if (day % 10 === 2) return "nd";
	if (day % 10 === 3) return "rd";
	return "th";
}

// "2025-02-03" → "3rd Feb 2025"
export function formatOrdinalDate(value?: string | null): string | null {
	if (!value) return null;
	const date = parseDate(value);
	if (!date) return value;
	const day = date.getDate();
	const month = date.toLocaleDateString("en-GB", { month: "short" });
	return `${day}${ordinalSuffix(day)} ${month} ${date.getFullYear()}`;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Compared at local midnight on both sides, so the time of day never shifts the
// count by a day.
export function daysUntil(value?: string | null): number | null {
	if (!value) return null;
	const target = parseDate(value);
	if (!target) return null;

	const today = new Date();
	today.setHours(0, 0, 0, 0);
	target.setHours(0, 0, 0, 0);

	return Math.ceil((target.getTime() - today.getTime()) / MS_PER_DAY);
}
