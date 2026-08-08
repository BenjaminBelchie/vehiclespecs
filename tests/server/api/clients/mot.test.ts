import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { callAt, stubFetch } from "~~/support/fetch";
import {
	motHistoryUrl,
	motPayload,
	motTest,
	TOKEN_URL,
	tokenBody,
} from "~~/support/fixtures/mot";

// tokenCache is module-level state. Without resetModules the second test in the
// file would inherit the first test's token and the cache assertions would be
// meaningless.
async function freshClient() {
	vi.resetModules();
	return import("~/server/api/clients/mot");
}

beforeEach(() => {
	vi.useFakeTimers();
	vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
});

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

describe("access token", () => {
	it("requests a client-credentials token from the configured endpoint", async () => {
		const mock = stubFetch({ body: tokenBody() }, { body: motPayload() });
		const { getMotHistory } = await freshClient();

		await getMotHistory("AB12CDE");

		const call = callAt(mock, 0);
		expect(call.url).toBe(TOKEN_URL);
		expect(call.method).toBe("POST");
		expect(call.headers.get("content-type")).toBe(
			"application/x-www-form-urlencoded",
		);

		const params = new URLSearchParams(String(call.body));
		expect(params.get("grant_type")).toBe("client_credentials");
		expect(params.get("client_id")).toBe("test-client-id");
		expect(params.get("client_secret")).toBe("test-client-secret");
		expect(params.get("scope")).toBe("https://tapi.dvsa.gov.uk/.default");
	});

	it("reuses the cached token across two lookups", async () => {
		const mock = stubFetch(
			{ body: tokenBody() },
			{ body: motPayload() },
			{ body: motPayload() },
		);
		const { getMotHistory } = await freshClient();

		await getMotHistory("AB12CDE");
		await getMotHistory("XY34FGH");

		expect(mock).toHaveBeenCalledTimes(3);
		expect(callAt(mock, 0).url).toBe(TOKEN_URL);
		expect(callAt(mock, 1).url).toBe(motHistoryUrl("AB12CDE"));
		expect(callAt(mock, 2).url).toBe(motHistoryUrl("XY34FGH"));
	});

	it("keeps using the token right up to the refresh buffer", async () => {
		const mock = stubFetch(
			{ body: tokenBody({ expires_in: 3600 }) },
			{ body: motPayload() },
			{ body: motPayload() },
		);
		const { getMotHistory } = await freshClient();

		await getMotHistory("AB12CDE");
		// Buffer opens 5 minutes before the 3600s expiry, i.e. at 3300s.
		vi.setSystemTime(new Date("2026-01-01T00:54:59.000Z"));
		await getMotHistory("AB12CDE");

		expect(mock).toHaveBeenCalledTimes(3);
	});

	it("refreshes the token once inside the five-minute buffer", async () => {
		const mock = stubFetch(
			{ body: tokenBody({ expires_in: 3600 }) },
			{ body: motPayload() },
			{ body: tokenBody({ access_token: "second-token" }) },
			{ body: motPayload() },
		);
		const { getMotHistory } = await freshClient();

		await getMotHistory("AB12CDE");
		vi.setSystemTime(new Date("2026-01-01T00:55:00.000Z"));
		await getMotHistory("AB12CDE");

		expect(mock).toHaveBeenCalledTimes(4);
		expect(callAt(mock, 2).url).toBe(TOKEN_URL);
		expect(callAt(mock, 3).headers.get("authorization")).toBe(
			"Bearer second-token",
		);
	});

	it("fails with the token endpoint's status when it rejects the credentials", async () => {
		stubFetch({ status: 401, statusText: "Unauthorized", body: {} });
		const { getMotHistory } = await freshClient();

		await expect(getMotHistory("AB12CDE")).rejects.toMatchObject({
			name: "MotApiError",
			statusCode: 401,
			message: "Failed to obtain MOT API access token: Unauthorized",
		});
	});

	it("rejects a token response with no expiry", async () => {
		stubFetch(
			{ body: { access_token: "test-access-token" } },
			{ body: motPayload() },
		);
		const { getMotHistory } = await freshClient();

		await expect(getMotHistory("AB12CDE")).rejects.toMatchObject({
			name: "ZodError",
		});
	});
});

describe("history request", () => {
	it("sends the bearer token and API key", async () => {
		const mock = stubFetch({ body: tokenBody() }, { body: motPayload() });
		const { getMotHistory } = await freshClient();

		await getMotHistory("AB12CDE");

		const call = callAt(mock, 1);
		expect(call.headers.get("authorization")).toBe("Bearer test-access-token");
		expect(call.headers.get("x-api-key")).toBe("test-mot-api-key");
	});

	it("normalises the registration into the path", async () => {
		const mock = stubFetch({ body: tokenBody() }, { body: motPayload() });
		const { getMotHistory } = await freshClient();

		await getMotHistory(" ab12 cde ");

		expect(callAt(mock, 1).url).toBe(motHistoryUrl("AB12CDE"));
	});

	it("URL-encodes a registration that would otherwise break the path", async () => {
		const mock = stubFetch({ body: tokenBody() }, { body: motPayload() });
		const { getMotHistory } = await freshClient();

		await getMotHistory("AB/12CDE");

		expect(callAt(mock, 1).url).toBe(motHistoryUrl("AB%2F12CDE"));
	});
});

describe("errors", () => {
	it("maps 404 to no-history-found", async () => {
		stubFetch({ body: tokenBody() }, { status: 404, body: {} });
		const { getMotHistory } = await freshClient();

		await expect(getMotHistory("AB12CDE")).rejects.toMatchObject({
			statusCode: 404,
			message: "No MOT history found for this vehicle",
		});
	});

	it("maps 400 to an invalid registration", async () => {
		stubFetch({ body: tokenBody() }, { status: 400, body: {} });
		const { getMotHistory } = await freshClient();

		await expect(getMotHistory("AB12CDE")).rejects.toMatchObject({
			statusCode: 400,
			message: "Invalid registration number",
		});
	});

	it("carries the status text through on any other failure", async () => {
		stubFetch(
			{ body: tokenBody() },
			{ status: 503, statusText: "Service Unavailable", body: {} },
		);
		const { getMotHistory } = await freshClient();

		await expect(getMotHistory("AB12CDE")).rejects.toMatchObject({
			statusCode: 503,
			message: "MOT History API error: Service Unavailable",
		});
	});
});

describe("response schema", () => {
	async function lookupWith(payload: Record<string, unknown>) {
		stubFetch({ body: tokenBody() }, { body: payload });
		const { getMotHistory } = await freshClient();
		return getMotHistory("AB12CDE");
	}

	it("parses a DVSA test with defects", async () => {
		const data = await lookupWith(
			motPayload({
				motTests: [
					motTest({
						testResult: "FAILED",
						defects: [
							{
								text: "Nearside front tyre worn",
								type: "MAJOR",
								dangerous: false,
							},
						],
					}),
				],
			}),
		);

		const [test] = data.motTests ?? [];
		expect(test?.dataSource).toBe("DVSA");
		expect(test?.testResult).toBe("FAILED");
		expect(test && "defects" in test ? test.defects : undefined).toHaveLength(
			1,
		);
	});

	it("parses a DVA NI test, which carries no defects field", async () => {
		const data = await lookupWith(
			motPayload({
				motTests: [
					{
						dataSource: "DVA NI",
						completedDate: "2024-03-14T10:22:00.000Z",
						testResult: "PASSED",
						odometerResultType: "READ",
						odometerValue: "48210",
						odometerUnit: "MI",
					},
				],
			}),
		);

		const [test] = data.motTests ?? [];
		expect(test?.dataSource).toBe("DVA NI");
		expect(test && "defects" in test).toBe(false);
	});

	it("parses a CVS test with a location", async () => {
		const data = await lookupWith(
			motPayload({
				motTests: [motTest({ dataSource: "CVS", location: "Leeds ATF" })],
			}),
		);

		const [test] = data.motTests ?? [];
		expect(test?.dataSource).toBe("CVS");
		expect(test && "location" in test ? test.location : undefined).toBe(
			"Leeds ATF",
		);
	});

	// The API returns values outside its own published enum. The schema widens
	// `type` to a plain string for exactly this reason; this test stops anyone
	// "tidying" it back to an enum.
	it("accepts the undocumented PRS defect type", async () => {
		const data = await lookupWith(
			motPayload({
				motTests: [
					motTest({ defects: [{ text: "Rectified at test", type: "PRS" }] }),
				],
			}),
		);

		const [test] = data.motTests ?? [];
		const defects = test && "defects" in test ? test.defects : undefined;
		expect(defects?.[0]?.type).toBe("PRS");
	});

	it("parses a newly registered vehicle with a due date and no tests", async () => {
		const data = await lookupWith({
			registration: "AB12CDE",
			make: "FORD",
			hasOutstandingRecall: "Unknown",
			manufactureYear: "2025",
			motTestDueDate: "2028-06-01",
		});

		expect(data.motTests).toBeUndefined();
		expect(data.motTestDueDate).toBe("2028-06-01");
		expect(data.hasOutstandingRecall).toBe("Unknown");
	});

	it("rejects an unknown data source", async () => {
		await expect(
			lookupWith(
				motPayload({ motTests: [motTest({ dataSource: "MADE UP" })] }),
			),
		).rejects.toThrow();
	});

	it("rejects a test result outside PASSED and FAILED", async () => {
		await expect(
			lookupWith(motPayload({ motTests: [motTest({ testResult: "PRS" })] })),
		).rejects.toThrow();
	});

	it("rejects a response with no recall status", async () => {
		await expect(
			lookupWith(motPayload({ hasOutstandingRecall: undefined })),
		).rejects.toThrow();
	});
});
