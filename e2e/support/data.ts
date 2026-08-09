import type { DvlaVehicle } from "~/server/api/clients/dvla";
import type { MotResponse } from "~/server/api/clients/mot";

// Every plate except tooLong is 7 characters. The Zod schema caps
// registrations at 8, so a longer one is rejected before any lookup runs —
// which is exactly what tooLong is for.
export const REGS = {
	canonical: "AB12CDE",
	second: "XY19ZAB",
	notFound: "NOTFND1",
	motFail: "MOTFAIL",
	tooLong: "TOOLONGREG",
	probe: "PROBE01",
} as const;

export const canonicalVehicle: DvlaVehicle = {
	registrationNumber: REGS.canonical,
	make: "FORD",
	colour: "Blue",
	fuelType: "PETROL",
	engineCapacity: 1499,
	yearOfManufacture: 2018,
	monthOfFirstRegistration: "2018-03",
	taxStatus: "Taxed",
	taxDueDate: "2030-03-01",
	motStatus: "Valid",
	motExpiryDate: "2030-02-28",
	co2Emissions: 120,
	euroStatus: "EURO 6",
	wheelplan: "2 AXLE RIGID BODY",
	typeApproval: "M1",
	markedForExport: false,
};

export const secondVehicle: DvlaVehicle = {
	registrationNumber: REGS.second,
	make: "TOYOTA",
	colour: "Red",
	fuelType: "HYBRID ELECTRIC",
	engineCapacity: 1798,
	yearOfManufacture: 2019,
	taxStatus: "Taxed",
	motStatus: "Valid",
	markedForExport: false,
};

export const motFailVehicle: DvlaVehicle = {
	registrationNumber: REGS.motFail,
	make: "HONDA",
	colour: "Black",
	yearOfManufacture: 2017,
	taxStatus: "Taxed",
	motStatus: "Valid",
	markedForExport: false,
};

export const canonicalMot: MotResponse = {
	registration: REGS.canonical,
	make: "FORD",
	model: "Focus",
	hasOutstandingRecall: "No",
	motTests: [
		{
			dataSource: "DVSA",
			completedDate: "2024-03-15T10:00:00.000Z",
			testResult: "PASSED",
			expiryDate: "2025-03-14",
			odometerValue: "48210",
			odometerUnit: "MI",
			odometerResultType: "READ",
			motTestNumber: "111122223333",
			defects: [],
		},
		{
			dataSource: "DVSA",
			completedDate: "2023-03-10T10:00:00.000Z",
			testResult: "FAILED",
			odometerValue: "36004",
			odometerUnit: "MI",
			odometerResultType: "READ",
			motTestNumber: "444455556666",
			defects: [
				{ text: "Nearside front tyre worn", type: "MAJOR", dangerous: false },
			],
		},
	],
};
