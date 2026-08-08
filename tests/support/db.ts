import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as schema from "~/server/db/schema";

export type TestDb = Awaited<ReturnType<typeof createTestDb>>;

// PGlite is real Postgres in WASM, so unique indexes and joins behave as in production.
export async function createTestDb() {
	const client = new PGlite();
	const db = drizzle(client, { schema });

	await migrate(db, { migrationsFolder: "drizzle" });

	return db;
}

// Cheaper than rebuilding the database per test, and just as isolated.
export async function resetTestDb(db: TestDb) {
	await db.execute(
		sql`TRUNCATE TABLE "saved_cars", "vehicle_specs", "dvla_cache", "mot_history_cache" RESTART IDENTITY CASCADE`,
	);
}
