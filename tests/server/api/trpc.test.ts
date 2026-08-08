import { auth } from "@clerk/nextjs/server";
import { describe, expect, it, vi } from "vitest";

import { createTRPCContext } from "~/server/api/trpc";
import { createTestDb } from "~~/support/db";

vi.mock("@clerk/nextjs/server", () => ({
	auth: vi.fn(),
}));

describe("createTRPCContext", () => {
	it("surfaces a signed-in caller's userId on the context", async () => {
		vi.mocked(auth).mockResolvedValue({ userId: "user_abc" } as Awaited<
			ReturnType<typeof auth>
		>);

		const ctx = await createTRPCContext({ headers: new Headers() });

		expect(ctx.userId).toBe("user_abc");
	});

	it("yields a null userId for a signed-out caller", async () => {
		vi.mocked(auth).mockResolvedValue({ userId: null } as Awaited<
			ReturnType<typeof auth>
		>);

		const ctx = await createTRPCContext({ headers: new Headers() });

		expect(ctx.userId).toBeNull();
	});

	it("preserves the passed headers on the context", async () => {
		vi.mocked(auth).mockResolvedValue({ userId: null } as Awaited<
			ReturnType<typeof auth>
		>);
		const headers = new Headers({ "x-test": "1" });

		const ctx = await createTRPCContext({ headers });

		expect(ctx.headers).toBe(headers);
	});

	it("puts a db instance on the context", async () => {
		vi.mocked(auth).mockResolvedValue({ userId: null } as Awaited<
			ReturnType<typeof auth>
		>);

		const ctx = await createTRPCContext({ headers: new Headers() });

		expect(ctx.db).toBeDefined();
	});

	it("accepts an optional database override", async () => {
		vi.mocked(auth).mockResolvedValue({ userId: null } as Awaited<
			ReturnType<typeof auth>
		>);
		const testDb = await createTestDb();

		const ctx = await createTRPCContext({ headers: new Headers(), db: testDb });

		expect(ctx.db).toBe(testDb);
	});
});
