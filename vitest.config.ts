import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		tsconfigPaths: true,
	},
	test: {
		environment: "node",
		include: ["tests/**/*.test.{ts,tsx}"],
		hookTimeout: 30000,
		testTimeout: 30000,
		// Services and clients import ~/env. Tests never call out, so these are
		// placeholders — but they must be present and URL-shaped, because the
		// client tests assert on the URLs and headers built from them. The two
		// base URLs must match the fixtures in tests/support/fixtures/, and are
		// required rather than optional because SKIP_ENV_VALIDATION bypasses the
		// Zod defaults declared in src/env.js.
		env: {
			SKIP_ENV_VALIDATION: "1",
			// Date-only ISO strings parse as UTC midnight; pin the runner's zone
			// so local-time getters don't shift them onto the wrong day.
			TZ: "UTC",
			DATABASE_URL: "postgresql://test:test@localhost:5432/test",
			DVLA_API_KEY: "test-dvla-api-key",
			DVLA_MOT_HISTORY_CLIENT_ID: "test-client-id",
			DVLA_MOT_HISTORY_CLIENT_SECRET: "test-client-secret",
			DVLA_MOT_HISTORY_API_KEY: "test-mot-api-key",
			DVLA_MOT_HISTORY_SCOPE_URL: "https://tapi.dvsa.gov.uk/.default",
			DVLA_MOT_HISTORY_TOKEN_URL: "https://login.test/token",
			DVLA_API_BASE_URL: "https://dvla.test/vehicle-enquiry/v1/vehicles",
			DVLA_MOT_HISTORY_BASE_URL: "https://mot.test",
		},
		coverage: {
			provider: "v8",
			reporter: ["text", "html"],
			// Scoped to the layers this suite tests. Components are excluded
			// because rendering tests are deferred; including them would report
			// them as 0% via a parser error rather than a real measurement.
			include: ["src/server/**", "src/lib/**", "src/app/**/*.helpers.ts"],
			exclude: ["src/server/db/index.ts"],
		},
	},
});
