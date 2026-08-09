import { z } from "zod";
import { env } from "~/env";

// ---------------------------------------------------------------------------
// Zod schemas — mirrors the DVSA MOT History OpenAPI specification
// ---------------------------------------------------------------------------

export const defectSchema = z.object({
	text: z.string().nullable().optional(),
	// The API returns undocumented values (e.g. "PRS") beyond the OpenAPI spec enum,
	// so we accept any string and handle unknown types gracefully in the UI.
	type: z.string().nullable().optional(),
	dangerous: z.boolean().nullable().optional(),
});

export type Defect = z.infer<typeof defectSchema>;

const baseMotTestSchema = z.object({
	registrationAtTimeOfTest: z.string().nullable().optional(),
	completedDate: z.string(),
	testResult: z.enum(["PASSED", "FAILED"]),
	expiryDate: z.string().nullable().optional(),
	odometerValue: z.string().nullable().optional(),
	odometerUnit: z.enum(["MI", "KM"]).nullable().optional(),
	odometerResultType: z.enum(["READ", "UNREADABLE", "NO_ODOMETER"]),
	motTestNumber: z.string().nullable().optional(),
});

const dvsaMotTestSchema = baseMotTestSchema.extend({
	dataSource: z.literal("DVSA"),
	defects: z.array(defectSchema).nullable().optional(),
});

const dvaniMotTestSchema = baseMotTestSchema.extend({
	dataSource: z.literal("DVA NI"),
});

const cvsMotTestSchema = baseMotTestSchema.extend({
	dataSource: z.literal("CVS"),
	location: z.string().nullable().optional(),
	defects: z.array(defectSchema).nullable().optional(),
});

export const motTestSchema = z.discriminatedUnion("dataSource", [
	dvsaMotTestSchema,
	dvaniMotTestSchema,
	cvsMotTestSchema,
]);

export type MotApiTest = z.infer<typeof motTestSchema>;

// Combined response schema — handles both VehicleWithMot and NewRegVehicle
// Since both share the same hasOutstandingRecall field and differ only by
// motTests vs motTestDueDate, we use a single flexible schema.
export const motResponseSchema = z.object({
	registration: z.string().nullable().optional(),
	make: z.string().nullable().optional(),
	model: z.string().nullable().optional(),
	fuelType: z.string().nullable().optional(),
	primaryColour: z.string().nullable().optional(),
	registrationDate: z.string().nullable().optional(),
	manufactureDate: z.string().nullable().optional(),
	hasOutstandingRecall: z.enum(["Yes", "No", "Unknown", "Unavailable"]),
	// VehicleWithMot fields
	firstUsedDate: z.string().nullable().optional(),
	engineSize: z.string().nullable().optional(),
	motTests: z.array(motTestSchema).optional(),
	// NewRegVehicle fields
	manufactureYear: z.string().nullable().optional(),
	motTestDueDate: z.string().nullable().optional(),
});

export type MotResponse = z.infer<typeof motResponseSchema>;

// ---------------------------------------------------------------------------
// Error class
// ---------------------------------------------------------------------------

export class MotApiError extends Error {
	constructor(
		public readonly statusCode: number,
		message: string,
	) {
		super(message);
		this.name = "MotApiError";
	}
}

// ---------------------------------------------------------------------------
// OAuth2 token cache — module-level, lives for the server process lifetime.
// Tokens are valid for 60 minutes; we refresh 5 minutes before expiry.
// ---------------------------------------------------------------------------

let tokenCache: { accessToken: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
	const bufferMs = 5 * 60 * 1000;
	if (tokenCache && Date.now() < tokenCache.expiresAt - bufferMs) {
		return tokenCache.accessToken;
	}

	const params = new URLSearchParams({
		grant_type: "client_credentials",
		client_id: env.DVLA_MOT_HISTORY_CLIENT_ID,
		client_secret: env.DVLA_MOT_HISTORY_CLIENT_SECRET,
		scope: env.DVLA_MOT_HISTORY_SCOPE_URL,
	});

	const response = await fetch(env.DVLA_MOT_HISTORY_TOKEN_URL, {
		method: "POST",
		headers: { "content-type": "application/x-www-form-urlencoded" },
		body: params.toString(),
		cache: "no-store",
	});

	if (!response.ok) {
		throw new MotApiError(
			response.status,
			`Failed to obtain MOT API access token: ${response.statusText}`,
		);
	}

	const tokenData = z
		.object({ access_token: z.string(), expires_in: z.number() })
		.parse(await response.json());

	tokenCache = {
		accessToken: tokenData.access_token,
		expiresAt: Date.now() + tokenData.expires_in * 1000,
	};

	return tokenCache.accessToken;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Fetch MOT test history for a vehicle by registration number.
 * Handles OAuth2 token acquisition/caching automatically.
 *
 * @throws {MotApiError} on HTTP errors (404 = no history found, etc.)
 */
export async function getMotHistory(
	registration: string,
): Promise<MotResponse> {
	const normalised = registration.replaceAll(/\s/g, "").toUpperCase();
	const accessToken = await getAccessToken();

	const baseUrl = env.DVLA_MOT_HISTORY_BASE_URL.replace(/\/+$/, "");
	const response = await fetch(
		`${baseUrl}/v1/trade/vehicles/registration/${encodeURIComponent(normalised)}`,
		{
			headers: {
				Authorization: `Bearer ${accessToken}`,
				"X-API-Key": env.DVLA_MOT_HISTORY_API_KEY,
			},
			cache: "no-store",
		},
	);

	if (!response.ok) {
		if (response.status === 404) {
			throw new MotApiError(404, "No MOT history found for this vehicle");
		}
		if (response.status === 400) {
			throw new MotApiError(400, "Invalid registration number");
		}
		throw new MotApiError(
			response.status,
			`MOT History API error: ${response.statusText}`,
		);
	}

	const data: unknown = await response.json();
	return motResponseSchema.parse(data);
}
