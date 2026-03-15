import { z } from "zod";
import { env } from "~/env";

const DVLA_BASE_URL =
	"https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles";

export const dvlaVehicleSchema = z.object({
	registrationNumber: z.string(),
	make: z.string().optional(),
	colour: z.string().optional(),
	fuelType: z.string().optional(),
	engineCapacity: z.number().optional(),
	yearOfManufacture: z.number().optional(),
	monthOfFirstRegistration: z.string().optional(),
	taxStatus: z.string().optional(),
	taxDueDate: z.string().optional(),
	motStatus: z.string().optional(),
	motExpiryDate: z.string().optional(),
	co2Emissions: z.number().optional(),
	markedForExport: z.boolean().optional(),
	typeApproval: z.string().optional(),
	wheelplan: z.string().optional(),
	revenueWeight: z.number().optional(),
	euroStatus: z.string().optional(),
});

export type DvlaVehicle = z.infer<typeof dvlaVehicleSchema>;

export class DvlaApiError extends Error {
	constructor(
		public readonly statusCode: number,
		message: string,
	) {
		super(message);
		this.name = "DvlaApiError";
	}
}

/**
 * Look up a vehicle by registration number using the DVLA Vehicle Enquiry API.
 *
 * Normalises the input (strips whitespace, uppercases) before sending.
 * Returns a parsed & validated `DvlaVehicle` on success.
 *
 * @throws {DvlaApiError} on non-2xx responses (404 = vehicle not found, etc.)
 */
export async function lookupVehicle(
	registrationNumber: string,
): Promise<DvlaVehicle> {
	const normalised = registrationNumber.replaceAll(/\s/g, "").toUpperCase();

	const response = await fetch(DVLA_BASE_URL, {
		method: "POST",
		headers: {
			"x-api-key": env.DVLA_API_KEY,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ registrationNumber: normalised }),
		next: { revalidate: 3600 },
	});

	if (!response.ok) {
		if (response.status === 404) {
			throw new DvlaApiError(404, "Vehicle not found");
		}
		if (response.status === 400) {
			throw new DvlaApiError(400, "Invalid registration number");
		}
		throw new DvlaApiError(
			response.status,
			`DVLA API error: ${response.statusText}`,
		);
	}

	const data: unknown = await response.json();
	return dvlaVehicleSchema.parse(data);
}
