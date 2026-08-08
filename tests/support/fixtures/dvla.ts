export const DVLA_URL =
	"https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles";

// Deliberately typed loosely: these tests feed raw JSON through the schema, so
// fixtures must be able to express invalid payloads too.
export function dvlaPayload(
	overrides: Record<string, unknown> = {},
): Record<string, unknown> {
	return {
		registrationNumber: "AB12CDE",
		make: "FORD",
		colour: "Blue",
		fuelType: "PETROL",
		engineCapacity: 1499,
		yearOfManufacture: 2018,
		taxStatus: "Taxed",
		motStatus: "Valid",
		co2Emissions: 120,
		markedForExport: false,
		...overrides,
	};
}
