import { afterEach, describe, expect, it, vi } from "vitest";

import {
	daysUntil,
	formatISOTimestampAsMonthYear,
	formatMonthYear,
	formatOrdinalDate,
	formatShortDate,
} from "~/lib/dates";

afterEach(() => {
	vi.useRealTimers();
});

describe("formatMonthYear", () => {
	it("turns a YYYY-MM value into a short month and year", () => {
		expect(formatMonthYear("2025-02")).toBe("Feb 2025");
	});

	it("handles a single-digit month", () => {
		// Node's ICU data abbreviates September as "Sept" in en-GB.
		expect(formatMonthYear("2025-09")).toBe("Sept 2025");
	});

	it("returns null when there is no value", () => {
		expect(formatMonthYear(null)).toBeNull();
		expect(formatMonthYear(undefined)).toBeNull();
		expect(formatMonthYear("")).toBeNull();
	});

	it("echoes back an out-of-range month", () => {
		expect(formatMonthYear("2025-13")).toBe("2025-13");
	});

	// V8's lenient legacy parser would otherwise accept these once "-01" is
	// appended and render a plausible but wrong date.
	it.each([
		"not-a-date",
		"Feb 2025",
		"2025",
		"25-02",
		"2025-2",
	])("echoes back %o rather than inventing a date", (input) => {
		expect(formatMonthYear(input)).toBe(input);
	});
});

describe("formatShortDate", () => {
	it("formats a date as day, short month, year", () => {
		expect(formatShortDate("2025-02-03")).toBe("3 Feb 2025");
	});

	it("returns null when there is no value", () => {
		expect(formatShortDate(null)).toBeNull();
	});

	it("echoes back a value it cannot parse", () => {
		expect(formatShortDate("garbage")).toBe("garbage");
	});

	it("rejects invalid calendar dates", () => {
		expect(formatShortDate("2025-02-30")).toBe("2025-02-30");
		expect(formatShortDate("2025-13-01")).toBe("2025-13-01");
		expect(formatShortDate("2025-00-01")).toBe("2025-00-01");
		expect(formatShortDate("2025-02-00")).toBe("2025-02-00");
	});

	it("preserves the date components regardless of browser timezone", () => {
		expect(formatShortDate("2025-12-31")).toBe("31 Dec 2025");
		expect(formatShortDate("2025-01-01")).toBe("1 Jan 2025");
	});
});

describe("formatOrdinalDate", () => {
	it.each([
		["2025-02-01", "1st Feb 2025"],
		["2025-02-02", "2nd Feb 2025"],
		["2025-02-03", "3rd Feb 2025"],
		["2025-02-04", "4th Feb 2025"],
	])("suffixes %s correctly", (input, expected) => {
		expect(formatOrdinalDate(input)).toBe(expected);
	});

	// The teens are the case a naive `day % 10` implementation gets wrong.
	it.each([
		["2025-02-11", "11th Feb 2025"],
		["2025-02-12", "12th Feb 2025"],
		["2025-02-13", "13th Feb 2025"],
	])("uses 'th' for the teens: %s", (input, expected) => {
		expect(formatOrdinalDate(input)).toBe(expected);
	});

	it.each([
		["2025-02-21", "21st Feb 2025"],
		["2025-02-22", "22nd Feb 2025"],
		["2025-02-23", "23rd Feb 2025"],
		["2025-01-31", "31st Jan 2025"],
	])("resumes the normal suffixes after the teens: %s", (input, expected) => {
		expect(formatOrdinalDate(input)).toBe(expected);
	});

	it("returns null when there is no value", () => {
		expect(formatOrdinalDate(null)).toBeNull();
	});

	it("echoes back a value it cannot parse", () => {
		expect(formatOrdinalDate("garbage")).toBe("garbage");
	});

	it("rejects invalid calendar dates", () => {
		expect(formatOrdinalDate("2025-02-30")).toBe("2025-02-30");
	});
});

describe("daysUntil", () => {
	function pinToday(iso: string) {
		vi.useFakeTimers();
		vi.setSystemTime(new Date(iso));
	}

	it("returns null when there is no value", () => {
		expect(daysUntil(null)).toBeNull();
	});

	it("returns null for a value it cannot parse", () => {
		expect(daysUntil("garbage")).toBeNull();
	});

	it("returns zero for today", () => {
		pinToday("2026-06-15T09:30:00");
		expect(daysUntil("2026-06-15")).toBe(0);
	});

	it("counts forward to a future date", () => {
		pinToday("2026-06-15T09:30:00");
		expect(daysUntil("2026-06-25")).toBe(10);
	});

	it("counts backward for a past date", () => {
		pinToday("2026-06-15T09:30:00");
		expect(daysUntil("2026-06-05")).toBe(-10);
	});

	it("ignores the time of day on both sides", () => {
		pinToday("2026-06-15T23:59:00");
		expect(daysUntil("2026-06-16")).toBe(1);
	});

	it("crosses a month boundary", () => {
		pinToday("2026-06-29T12:00:00");
		expect(daysUntil("2026-07-02")).toBe(3);
	});

	it("rejects invalid calendar dates", () => {
		pinToday("2026-06-15T12:00:00");
		expect(daysUntil("2025-02-30")).toBeNull();
	});

	it("computes day difference using UTC components across DST transitions", () => {
		pinToday("2026-03-28T12:00:00Z");
		expect(daysUntil("2026-03-30")).toBe(2);
		pinToday("2026-10-24T12:00:00Z");
		expect(daysUntil("2026-10-26")).toBe(2);
	});

	it("handles dates near month boundaries correctly in all timezones", () => {
		pinToday("2026-01-31T23:00:00Z");
		expect(daysUntil("2026-02-01")).toBe(1);
		pinToday("2026-02-01T01:00:00Z");
		expect(daysUntil("2026-01-31")).toBe(-1);
	});
});

describe("formatISOTimestampAsMonthYear", () => {
	it("formats an ISO timestamp using its UTC date components", () => {
		expect(formatISOTimestampAsMonthYear("2024-03-14T10:22:00.000Z")).toBe(
			"Mar 2024",
		);
	});

	it("handles timestamps near month boundaries without timezone shift", () => {
		expect(formatISOTimestampAsMonthYear("2024-01-31T23:59:00.000Z")).toBe(
			"Jan 2024",
		);
		expect(formatISOTimestampAsMonthYear("2024-02-01T00:01:00.000Z")).toBe(
			"Feb 2024",
		);
	});

	it("echoes back a value it cannot parse", () => {
		expect(formatISOTimestampAsMonthYear("garbage")).toBe("garbage");
	});
});
