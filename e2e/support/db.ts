import { sql } from "drizzle-orm";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "~/server/db/schema";

export type E2eDb = PostgresJsDatabase<typeof schema>;

export function e2eDatabaseUrl() {
	const url = process.env.E2E_DATABASE_URL;
	if (!url) {
		throw new Error(
			"E2E_DATABASE_URL is not set. Copy .env.e2e.example to .env.e2e and fill it in.",
		);
	}

	const name = new URL(url).pathname.slice(1);
	if (!name.endsWith("_e2e")) {
		throw new Error(
			`E2E_DATABASE_URL points at database "${name}", which does not end in "_e2e". ` +
				"Every table in this database is truncated before each test run — point it at a dedicated *_e2e database.",
		);
	}

	return url;
}

export function createE2eDb() {
	const client = postgres(e2eDatabaseUrl(), { max: 1 });
	return { client, db: drizzle(client, { schema }) };
}

// Postgres has no CREATE DATABASE IF NOT EXISTS, so check the catalogue first
// from the maintenance database.
export async function createDatabaseIfMissing() {
	const target = new URL(e2eDatabaseUrl());
	const name = target.pathname.slice(1);

	const admin = new URL(e2eDatabaseUrl());
	admin.pathname = "/postgres";
	const client = postgres(admin.toString(), { max: 1 });

	try {
		const existing = await client`
			SELECT 1 FROM pg_database WHERE datname = ${name}
		`;
		if (existing.length === 0) {
			// Identifiers cannot be parameterised; the name comes from our own env file.
			await client.unsafe(`CREATE DATABASE "${name}"`);
		}
	} finally {
		await client.end();
	}
}

export async function truncateAll(db: E2eDb) {
	await db.execute(
		sql`TRUNCATE TABLE "saved_cars", "vehicle_specs", "dvla_cache", "mot_history_cache" RESTART IDENTITY CASCADE`,
	);
}
