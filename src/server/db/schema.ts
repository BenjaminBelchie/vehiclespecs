import { relations } from "drizzle-orm";
import {
	boolean,
	decimal,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	serial,
	text,
	timestamp,
	uniqueIndex,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const fuelTypeEnum = pgEnum("fuel_type", [
	"PETROL",
	"DIESEL",
	"ELECTRIC",
	"HYBRID",
	"MILD_HYBRID",
	"PLUG_IN_HYBRID",
	"HYDROGEN",
	"OTHER",
]);

export const taxStatusEnum = pgEnum("tax_status", [
	"TAXED",
	"UNTAXED",
	"SORN",
	"UNKNOWN",
]);

export const motStatusEnum = pgEnum("mot_status", [
	"VALID",
	"NOT_VALID",
	"NO_DETAILS_HELD",
	"UNKNOWN",
]);

export const bodyStyleEnum = pgEnum("body_style", [
	"HATCHBACK",
	"SALOON",
	"ESTATE",
	"SUV",
	"COUPE",
	"CONVERTIBLE",
	"MPV",
	"PICKUP",
	"VAN",
	"OTHER",
]);

export const transmissionEnum = pgEnum("transmission", [
	"MANUAL",
	"AUTOMATIC",
	"SEMI_AUTOMATIC",
	"CVT",
]);

export const drivetrainEnum = pgEnum("drivetrain", [
	"FWD", // Front wheel drive
	"RWD", // Rear wheel drive
	"AWD", // All wheel drive
	"4WD", // Four wheel drive (selectable)
]);

export const motResultEnum = pgEnum("mot_result", ["PASS", "FAIL"]);

// ---------------------------------------------------------------------------
// vehicle_specs
// The internal trim/spec database. One row per trim level per model year range.
// ---------------------------------------------------------------------------

export const vehicleSpecs = pgTable(
	"vehicle_specs",
	{
		id: serial("id").primaryKey(),

		// Identity
		make: text("make").notNull(), // e.g. "FORD"
		model: text("model").notNull(), // e.g. "Focus"
		trimName: text("trim_name").notNull(), // e.g. "ST-Line"
		yearFrom: integer("year_from").notNull(),
		yearTo: integer("year_to"), // null = still in production

		// Body & drivetrain
		bodyStyle: bodyStyleEnum("body_style"),
		engineDescription: text("engine_description"), // e.g. "1.5 EcoBoost 150ps"
		engineCc: integer("engine_cc"),
		cylinders: integer("cylinders"),
		valves: integer("valves"),
		fuelType: fuelTypeEnum("fuel_type"),
		transmission: transmissionEnum("transmission"),
		gears: integer("gears"),
		drivetrain: drivetrainEnum("drivetrain"),
		doors: integer("doors"),
		seats: integer("seats"),

		// Performance
		powerBhp: integer("power_bhp"),
		torqueNm: integer("torque_nm"),
		zeroToSixty: decimal("zero_to_sixty", { precision: 4, scale: 2 }), // seconds
		topSpeedMph: integer("top_speed_mph"),

		// Economy & emissions
		combinedMpg: decimal("combined_mpg", { precision: 5, scale: 2 }),
		co2Gkm: integer("co2_gkm"),
		euroEmissionsStandard: integer("euro_emissions_standard"), // e.g. 6
		fuelCapacityLitres: decimal("fuel_capacity_litres", {
			precision: 5,
			scale: 2,
		}),

		// Dimensions & weight
		lengthMm: integer("length_mm"),
		widthMm: integer("width_mm"),
		wheelbaseMm: integer("wheelbase_mm"),
		turningCircleM: decimal("turning_circle_m", { precision: 4, scale: 2 }),
		kerbWeightKg: integer("kerb_weight_kg"),
		luggageSpaceLitres: integer("luggage_space_litres"),

		// Towing
		brakedTowingWeightKg: integer("braked_towing_weight_kg"),
		unbrakedTowingWeightKg: integer("unbraked_towing_weight_kg"),

		// Costs
		insuranceGroup: integer("insurance_group"), // 1–50
		annualRoadTaxGbp: integer("annual_road_tax_gbp"), // £
		priceWhenNewGbp: integer("price_when_new_gbp"), // £

		// Equipment
		standardEquipment: jsonb("standard_equipment").$type<string[]>(),
		optionalEquipment: jsonb("optional_equipment").$type<string[]>(),

		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at").defaultNow().notNull(),
	},
	(table) => ({
		// Fast lookup when matching DVLA make + year to available specs
		makeModelYearIdx: index("vs_make_model_year_idx").on(
			table.make,
			table.model,
			table.yearFrom,
			table.yearTo,
		),
	}),
);

// ---------------------------------------------------------------------------
// dvla_cache
// Short-term cache of DVLA Vehicle Enquiry API responses.
// One row per registration. Re-fetched when fetchedAt is older than 24 hours.
// ---------------------------------------------------------------------------

export const dvlaCache = pgTable(
	"dvla_cache",
	{
		id: serial("id").primaryKey(),
		registration: text("registration").notNull(), // normalised (uppercase, no spaces)

		// Core DVLA fields — stored flat for easy querying
		make: text("make"),
		colour: text("colour"),
		fuelType: fuelTypeEnum("fuel_type"),
		engineCapacity: integer("engine_capacity"), // cc
		yearOfManufacture: integer("year_of_manufacture"),
		monthOfFirstRegistration: text("month_of_first_registration"), // "YYYY-MM"

		// Tax
		taxStatus: taxStatusEnum("tax_status"),
		taxDueDate: text("tax_due_date"), // "YYYY-MM-DD"

		// MOT
		motStatus: motStatusEnum("mot_status"),
		motExpiryDate: text("mot_expiry_date"), // "YYYY-MM-DD"

		// Emissions & misc
		co2Emissions: integer("co2_emissions"), // g/km
		euroStatus: text("euro_status"), // e.g. "EURO 6"
		typeApproval: text("type_approval"),
		wheelplan: text("wheelplan"),
		revenueWeight: integer("revenue_weight"),
		markedForExport: boolean("marked_for_export").default(false),

		// Full raw API response — future-proofs against new fields
		rawResponse: jsonb("raw_response").notNull(),

		fetchedAt: timestamp("fetched_at").defaultNow().notNull(),
	},
	(table) => ({
		registrationIdx: uniqueIndex("dvla_cache_registration_idx").on(
			table.registration,
		),
	}),
);

// ---------------------------------------------------------------------------
// mot_history_cache
// Cached MOT test history from the DVSA MOT History API.
// One row per registration. Re-fetched when fetchedAt is older than 24 hours.
// ---------------------------------------------------------------------------

export const motHistoryCache = pgTable(
	"mot_history_cache",
	{
		id: serial("id").primaryKey(),
		registration: text("registration").notNull(),

		// Full parsed test list stored as JSONB — structure mirrors DVSA response
		tests: jsonb("tests").$type<MotTest[]>().notNull(),

		fetchedAt: timestamp("fetched_at").defaultNow().notNull(),
	},
	(table) => ({
		registrationIdx: uniqueIndex("mot_history_registration_idx").on(
			table.registration,
		),
	}),
);

// ---------------------------------------------------------------------------
// saved_cars
// A user's saved vehicles. Auth is handled by Clerk — no local users table.
// clerkUserId is the Clerk `userId` string from the session.
// ---------------------------------------------------------------------------

export const savedCars = pgTable(
	"saved_cars",
	{
		id: serial("id").primaryKey(),
		clerkUserId: text("clerk_user_id").notNull(),
		registration: text("registration").notNull(),

		// Snapshot of DVLA data at save time — so the saved card renders
		// even if the cache has expired, without an extra API call
		makeSnapshot: text("make_snapshot"),
		modelSnapshot: text("model_snapshot"),
		yearSnapshot: integer("year_snapshot"),
		colourSnapshot: text("colour_snapshot"),

		// The spec the user selected when they saved (nullable — they may not have chosen one)
		selectedSpecId: integer("selected_spec_id").references(
			() => vehicleSpecs.id,
			{ onDelete: "set null" },
		),

		savedAt: timestamp("saved_at").defaultNow().notNull(),
	},
	(table) => ({
		// A user can only save a given registration once
		userRegIdx: uniqueIndex("saved_cars_user_reg_idx").on(
			table.clerkUserId,
			table.registration,
		),
		// Fast lookup of all cars for a given user
		userIdx: index("saved_cars_user_idx").on(table.clerkUserId),
	}),
);

// ---------------------------------------------------------------------------
// Relations
// ---------------------------------------------------------------------------

export const savedCarsRelations = relations(savedCars, ({ one }) => ({
	selectedSpec: one(vehicleSpecs, {
		fields: [savedCars.selectedSpecId],
		references: [vehicleSpecs.id],
	}),
}));

export const vehicleSpecsRelations = relations(vehicleSpecs, ({ many }) => ({
	savedCars: many(savedCars),
}));

// ---------------------------------------------------------------------------
// TypeScript types (inferred from schema)
// ---------------------------------------------------------------------------

import type { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type VehicleSpec = InferSelectModel<typeof vehicleSpecs>;
export type NewVehicleSpec = InferInsertModel<typeof vehicleSpecs>;

export type DvlaCache = InferSelectModel<typeof dvlaCache>;
export type NewDvlaCache = InferInsertModel<typeof dvlaCache>;

export type MotHistoryCache = InferSelectModel<typeof motHistoryCache>;
export type NewMotHistoryCache = InferInsertModel<typeof motHistoryCache>;

export type SavedCar = InferSelectModel<typeof savedCars>;
export type NewSavedCar = InferInsertModel<typeof savedCars>;

// ---------------------------------------------------------------------------
// DVSA MOT test shape (used for the JSONB `tests` column type)
// ---------------------------------------------------------------------------

export type MotTest = {
	completedDate: string; // "YYYY.MM.DD HH:mm:ss"
	testResult: "PASSED" | "FAILED";
	expiryDate?: string; // "YYYY.MM.DD" — present on passes
	odometerValue?: number;
	odometerUnit?: "mi" | "km";
	motTestNumber: string;
	advisories: MotRfrItem[];
	failures: MotRfrItem[];
};

export type MotRfrItem = {
	text: string;
	type: "ADVISORY" | "MINOR" | "MAJOR" | "DANGEROUS";
	dangerous: boolean;
};
