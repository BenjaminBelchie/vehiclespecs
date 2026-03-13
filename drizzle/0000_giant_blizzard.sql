CREATE TYPE "public"."body_style" AS ENUM('HATCHBACK', 'SALOON', 'ESTATE', 'SUV', 'COUPE', 'CONVERTIBLE', 'MPV', 'PICKUP', 'VAN', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."drivetrain" AS ENUM('FWD', 'RWD', 'AWD', '4WD');--> statement-breakpoint
CREATE TYPE "public"."fuel_type" AS ENUM('PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID', 'MILD_HYBRID', 'PLUG_IN_HYBRID', 'HYDROGEN', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."mot_result" AS ENUM('PASS', 'FAIL');--> statement-breakpoint
CREATE TYPE "public"."mot_status" AS ENUM('VALID', 'NOT_VALID', 'NO_DETAILS_HELD', 'UNKNOWN');--> statement-breakpoint
CREATE TYPE "public"."tax_status" AS ENUM('TAXED', 'UNTAXED', 'SORN', 'UNKNOWN');--> statement-breakpoint
CREATE TYPE "public"."transmission" AS ENUM('MANUAL', 'AUTOMATIC', 'SEMI_AUTOMATIC', 'CVT');--> statement-breakpoint
CREATE TABLE "dvla_cache" (
	"id" serial PRIMARY KEY NOT NULL,
	"registration" text NOT NULL,
	"make" text,
	"colour" text,
	"fuel_type" "fuel_type",
	"engine_capacity" integer,
	"year_of_manufacture" integer,
	"month_of_first_registration" text,
	"tax_status" "tax_status",
	"tax_due_date" text,
	"mot_status" "mot_status",
	"mot_expiry_date" text,
	"co2_emissions" integer,
	"euro_status" text,
	"type_approval" text,
	"wheelplan" text,
	"revenue_weight" integer,
	"marked_for_export" boolean DEFAULT false,
	"raw_response" jsonb NOT NULL,
	"fetched_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mot_history_cache" (
	"id" serial PRIMARY KEY NOT NULL,
	"registration" text NOT NULL,
	"tests" jsonb NOT NULL,
	"fetched_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "saved_cars" (
	"id" serial PRIMARY KEY NOT NULL,
	"clerk_user_id" text NOT NULL,
	"registration" text NOT NULL,
	"make_snapshot" text,
	"model_snapshot" text,
	"year_snapshot" integer,
	"colour_snapshot" text,
	"selected_spec_id" integer,
	"saved_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicle_specs" (
	"id" serial PRIMARY KEY NOT NULL,
	"make" text NOT NULL,
	"model" text NOT NULL,
	"trim_name" text NOT NULL,
	"year_from" integer NOT NULL,
	"year_to" integer,
	"body_style" "body_style",
	"engine_description" text,
	"engine_cc" integer,
	"cylinders" integer,
	"valves" integer,
	"fuel_type" "fuel_type",
	"transmission" "transmission",
	"gears" integer,
	"drivetrain" "drivetrain",
	"doors" integer,
	"seats" integer,
	"power_bhp" integer,
	"torque_nm" integer,
	"zero_to_sixty" numeric(4, 2),
	"top_speed_mph" integer,
	"combined_mpg" numeric(5, 2),
	"co2_gkm" integer,
	"euro_emissions_standard" integer,
	"fuel_capacity_litres" numeric(5, 2),
	"length_mm" integer,
	"width_mm" integer,
	"wheelbase_mm" integer,
	"turning_circle_m" numeric(4, 2),
	"kerb_weight_kg" integer,
	"luggage_space_litres" integer,
	"braked_towing_weight_kg" integer,
	"unbraked_towing_weight_kg" integer,
	"insurance_group" integer,
	"annual_road_tax_gbp" integer,
	"price_when_new_gbp" integer,
	"standard_equipment" jsonb,
	"optional_equipment" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "saved_cars" ADD CONSTRAINT "saved_cars_selected_spec_id_vehicle_specs_id_fk" FOREIGN KEY ("selected_spec_id") REFERENCES "public"."vehicle_specs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "dvla_cache_registration_idx" ON "dvla_cache" USING btree ("registration");--> statement-breakpoint
CREATE UNIQUE INDEX "mot_history_registration_idx" ON "mot_history_cache" USING btree ("registration");--> statement-breakpoint
CREATE UNIQUE INDEX "saved_cars_user_reg_idx" ON "saved_cars" USING btree ("clerk_user_id","registration");--> statement-breakpoint
CREATE INDEX "saved_cars_user_idx" ON "saved_cars" USING btree ("clerk_user_id");--> statement-breakpoint
CREATE INDEX "vs_make_model_year_idx" ON "vehicle_specs" USING btree ("make","model","year_from","year_to");