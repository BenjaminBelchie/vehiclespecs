import { describe, expect, it } from "vitest";

import {
	normaliseRegistration,
	registrationNumber,
} from "~/server/api/services/registration";

describe("normaliseRegistration", () => {
	it("uppercases", () => {
		expect(normaliseRegistration("ab12cde")).toBe("AB12CDE");
	});

	it("strips interior, leading and trailing spaces", () => {
		expect(normaliseRegistration("  ab 12 cde  ")).toBe("AB12CDE");
	});

	it("strips tabs and newlines, not just spaces", () => {
		expect(normaliseRegistration("ab12\tcde\n")).toBe("AB12CDE");
	});

	it("leaves an already-normalised plate alone", () => {
		expect(normaliseRegistration("AB12CDE")).toBe("AB12CDE");
	});

	it("is idempotent", () => {
		const once = normaliseRegistration(" ab12 cde ");
		expect(normaliseRegistration(once)).toBe(once);
	});
});

describe("registrationNumber schema", () => {
	it("returns the normalised plate", () => {
		expect(registrationNumber.parse(" ab12 cde ")).toBe("AB12CDE");
	});

	it("accepts the maximum of eight characters", () => {
		expect(registrationNumber.parse("ABCD1234")).toBe("ABCD1234");
	});

	// Length is checked after normalising, so this 9-character input is valid.
	it("accepts a spaced plate that is only too long before normalising", () => {
		expect(registrationNumber.parse("ABCD 1234")).toBe("ABCD1234");
	});

	it("rejects nine characters once normalised", () => {
		expect(() => registrationNumber.parse("ABCD12345")).toThrow();
	});

	it("rejects whitespace-only input", () => {
		expect(() => registrationNumber.parse("   ")).toThrow();
	});

	it("rejects an empty string", () => {
		expect(() => registrationNumber.parse("")).toThrow();
	});
});
