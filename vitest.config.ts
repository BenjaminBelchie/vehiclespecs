import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		tsconfigPaths: true,
	},
	test: {
		environment: "node",
		include: ["src/**/*.test.ts"],
		// Services import the API clients, which import ~/env. Tests never call out,
		// so they run without real credentials.
		env: { SKIP_ENV_VALIDATION: "1" },
	},
});
