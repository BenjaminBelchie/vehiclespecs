import { createCaller } from "~/server/api/root";
import type { TestDb } from "~~/support/db";

// Defaults to a signed-out caller, so the authorisation tests read as the
// absence of a userId rather than the presence of a special one.
export function callerFor(db: TestDb, userId: string | null = null) {
	return createCaller({ db, userId, headers: new Headers() });
}
