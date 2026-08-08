import { afterEach, describe, expect, it, vi } from "vitest";

import { DvlaApiError, lookupVehicle } from "~/server/api/clients/dvla";
import { callAt, stubFetch } from "~~/support/fetch";
import { DVLA_URL, dvlaPayload } from "~~/support/fixtures/dvla";

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("request", () => {
	it("POSTs to the DVLA vehicle enquiry endpoint", async () => {
		const mock = stubFetch({ body: dvlaPayload() });

		await lookupVehicle("AB12CDE");

		const call = callAt(mock, 0);
		expect(call.url).toBe(DVLA_URL);
		expect(call.method).toBe("POST");
	});

	it("sends the API key and JSON content type", async () => {
		const mock = stubFetch({ body: dvlaPayload() });

		await lookupVehicle("AB12CDE");

		const call = callAt(mock, 0);
		expect(call.headers.get("x-api-key")).toBe("test-dvla-api-key");
		expect(call.headers.get("content-type")).toBe("application/json");
	});

	it("normalises a spaced lowercase plate in the request body", async () => {
		const mock = stubFetch({ body: dvlaPayload() });

		await lookupVehicle("  ab12 cde ");

		expect(callAt(mock, 0).body).toBe(
			JSON.stringify({ registrationNumber: "AB12CDE" }),
		);
	});
});

describe("success", () => {
	it("returns the parsed vehicle", async () => {
		stubFetch({ body: dvlaPayload({ make: "VAUXHALL" }) });

		const vehicle = await lookupVehicle("AB12CDE");

		expect(vehicle.registrationNumber).toBe("AB12CDE");
		expect(vehicle.make).toBe("VAUXHALL");
		expect(vehicle.engineCapacity).toBe(1499);
	});

	it("accepts a response carrying only the registration number", async () => {
		stubFetch({ body: { registrationNumber: "AB12CDE" } });

		const vehicle = await lookupVehicle("AB12CDE");

		expect(vehicle).toEqual({ registrationNumber: "AB12CDE" });
	});
});

describe("errors", () => {
	it("maps 404 to a not-found DvlaApiError", async () => {
		stubFetch({ status: 404, body: {} });

		await expect(lookupVehicle("AB12CDE")).rejects.toMatchObject({
			name: "DvlaApiError",
			statusCode: 404,
			message: "Vehicle not found",
		});
	});

	it("maps 400 to an invalid-registration DvlaApiError", async () => {
		stubFetch({ status: 400, body: {} });

		await expect(lookupVehicle("AB12CDE")).rejects.toMatchObject({
			statusCode: 400,
			message: "Invalid registration number",
		});
	});

	it("carries the status text through on any other failure", async () => {
		stubFetch({ status: 503, statusText: "Service Unavailable", body: {} });

		await expect(lookupVehicle("AB12CDE")).rejects.toMatchObject({
			statusCode: 503,
			message: "DVLA API error: Service Unavailable",
		});
	});

	it("throws DvlaApiError specifically, so the service can map it", async () => {
		stubFetch({ status: 404, body: {} });

		await expect(lookupVehicle("AB12CDE")).rejects.toBeInstanceOf(DvlaApiError);
	});
});

describe("schema", () => {
	it("rejects a response with no registration number", async () => {
		stubFetch({ body: dvlaPayload({ registrationNumber: undefined }) });

		await expect(lookupVehicle("AB12CDE")).rejects.toThrow();
	});

	it("rejects a numeric field that arrives as a string", async () => {
		stubFetch({ body: dvlaPayload({ engineCapacity: "1499" }) });

		await expect(lookupVehicle("AB12CDE")).rejects.toThrow();
	});
});
