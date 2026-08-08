function parseCalendarDate(value: string): Date | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!match) return null;

	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);

	const date = new Date(Date.UTC(year, month - 1, day));
	if (
		date.getUTCFullYear() !== year ||
		date.getUTCMonth() !== month - 1 ||
		date.getUTCDate() !== day
	) {
		return null;
	}

	return date;
}

function parseISOTimestamp(value: string): Date | null {
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

// Checked before parsing because a day has to be appended for Date to read
// YYYY-MM, and V8's lenient parser would turn "2025" or "not-a-date" into a
// plausible but wrong date rather than rejecting it.
const YEAR_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

// "2025-02" → "Feb 2025"
export function formatMonthYear(value?: string | null): string | null {
	if (!value) return null;
	if (!YEAR_MONTH.test(value)) return value;
	const date = parseCalendarDate(`${value}-01`);
	if (!date) return value;
	return date.toLocaleDateString("en-GB", {
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	});
}

// "2025-02-03" → "3 Feb 2025"
export function formatShortDate(value?: string | null): string | null {
	if (!value) return null;
	const date = parseCalendarDate(value);
	if (!date) return value;
	return date.toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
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
	const date = parseCalendarDate(value);
	if (!date) return value;
	const day = date.getUTCDate();
	const month = date.toLocaleDateString("en-GB", {
		month: "short",
		timeZone: "UTC",
	});
	return `${day}${ordinalSuffix(day)} ${month} ${date.getUTCFullYear()}`;
}

// "2024-03-14T10:22:00.000Z" → "Mar 2024"
export function formatISOTimestampAsMonthYear(value: string): string {
	const date = parseISOTimestamp(value);
	if (!date) return value;
	return date.toLocaleDateString("en-GB", {
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	});
}

export function daysUntil(value?: string | null): number | null {
	if (!value) return null;
	const target = parseCalendarDate(value);
	if (!target) return null;

	const now = new Date();
	const todayUTC = Date.UTC(
		now.getUTCFullYear(),
		now.getUTCMonth(),
		now.getUTCDate(),
	);
	const targetUTC = Date.UTC(
		target.getUTCFullYear(),
		target.getUTCMonth(),
		target.getUTCDate(),
	);

	return Math.round((targetUTC - todayUTC) / (24 * 60 * 60 * 1000));
}
