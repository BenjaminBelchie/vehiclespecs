export const TOKEN_URL = "https://login.test/token";

export function motHistoryUrl(registration: string) {
	return `https://history.mot.api.gov.uk/v1/trade/vehicles/registration/${registration}`;
}

export function tokenBody(
	overrides: Record<string, unknown> = {},
): Record<string, unknown> {
	return { access_token: "test-access-token", expires_in: 3600, ...overrides };
}

// Loosely typed on purpose — these fixtures must be able to express payloads
// the schema should reject.
export function motTest(
	overrides: Record<string, unknown> = {},
): Record<string, unknown> {
	return {
		dataSource: "DVSA",
		completedDate: "2024-03-14T10:22:00.000Z",
		testResult: "PASSED",
		expiryDate: "2025-03-13",
		odometerValue: "48210",
		odometerUnit: "MI",
		odometerResultType: "READ",
		motTestNumber: "123456789012",
		defects: [],
		...overrides,
	};
}

export function motPayload(
	overrides: Record<string, unknown> = {},
): Record<string, unknown> {
	return {
		registration: "AB12CDE",
		make: "FORD",
		model: "Focus",
		fuelType: "Petrol",
		primaryColour: "Blue",
		hasOutstandingRecall: "No",
		motTests: [motTest()],
		...overrides,
	};
}
