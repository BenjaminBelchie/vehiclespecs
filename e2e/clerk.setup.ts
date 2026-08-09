import { clerk, clerkSetup } from "@clerk/testing/playwright";
import { expect, test as setup } from "@playwright/test";

import { CLERK_STORAGE_STATE_PATH } from "./support/storage-state";

setup.describe.configure({ mode: "serial" });

setup("clerk setup", async () => {
	await clerkSetup();
});

setup("authenticate and save storage state", async ({ page }) => {
	const emailAddress = process.env.E2E_CLERK_USER_EMAIL;
	if (!emailAddress) {
		throw new Error("E2E_CLERK_USER_EMAIL is not set in .env.e2e");
	}

	await page.goto("/");
	await clerk.signIn({ page, emailAddress });

	await page.goto("/garage");
	await expect(
		page.getByRole("heading", { name: /Saved Vehicles/ }),
	).toBeVisible();

	await page.context().storageState({ path: CLERK_STORAGE_STATE_PATH });
});
