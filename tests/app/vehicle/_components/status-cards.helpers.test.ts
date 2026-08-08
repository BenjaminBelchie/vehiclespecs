import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	motStatusVariant,
	taxStatusVariant,
} from "~/app/vehicle/_components/status-cards.helpers";

// Every case depends on "today", so it is pinned for the whole file.
beforeEach(() => {
	vi.useFakeTimers();
	vi.setSystemTime(new Date("2026-06-15T09:00:00"));
});

afterEach(() => {
	vi.useRealTimers();
});

describe("taxStatusVariant", () => {
	it("is green when taxed with plenty of time left", () => {
		expect(taxStatusVariant("Taxed", "2026-09-13")).toBe("green");
	});

	it("is yellow when taxed and due in exactly thirty days", () => {
		expect(taxStatusVariant("Taxed", "2026-07-15")).toBe("yellow");
	});

	it("is green when taxed and due in thirty-one days", () => {
		expect(taxStatusVariant("Taxed", "2026-07-16")).toBe("green");
	});

	it("is green when taxed with no due date recorded", () => {
		expect(taxStatusVariant("Taxed", null)).toBe("green");
	});

	it("is red when the due date has already passed", () => {
		expect(taxStatusVariant("Taxed", "2026-05-01")).toBe("red");
	});

	it("is yellow on the due date itself", () => {
		expect(taxStatusVariant("Taxed", "2026-06-15")).toBe("yellow");
	});

	it("is yellow for a SORN vehicle regardless of date", () => {
		expect(taxStatusVariant("SORN", "2026-09-13")).toBe("yellow");
	});

	it("is yellow for a SORN vehicle even with a past due date", () => {
		expect(taxStatusVariant("SORN", "2026-05-01")).toBe("yellow");
	});

	it("is red when untaxed", () => {
		expect(taxStatusVariant("Untaxed", "2026-09-13")).toBe("red");
	});

	it("is red when the status is unknown", () => {
		expect(taxStatusVariant(null, null)).toBe("red");
	});
});

describe("motStatusVariant", () => {
	it("is green when valid with plenty of time left", () => {
		expect(motStatusVariant("Valid", "2026-09-13")).toBe("green");
	});

	it("is yellow when valid and expiring in exactly thirty days", () => {
		expect(motStatusVariant("Valid", "2026-07-15")).toBe("yellow");
	});

	it("is green when valid and expiring in thirty-one days", () => {
		expect(motStatusVariant("Valid", "2026-07-16")).toBe("green");
	});

	it("is green when valid with no expiry recorded", () => {
		expect(motStatusVariant("Valid", null)).toBe("green");
	});

	it("is red when the expiry has already passed", () => {
		expect(motStatusVariant("Valid", "2026-05-01")).toBe("red");
	});

	it("is yellow on the expiry day itself", () => {
		expect(motStatusVariant("Valid", "2026-06-15")).toBe("yellow");
	});

	it("is red the day after expiry", () => {
		expect(motStatusVariant("Valid", "2026-06-14")).toBe("red");
	});

	it("is red when not valid", () => {
		expect(motStatusVariant("Not valid", "2026-09-13")).toBe("red");
	});

	it("is red when the status is unknown", () => {
		expect(motStatusVariant(null, null)).toBe("red");
	});
});
