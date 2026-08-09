import { expect, test } from "@playwright/test";

test("the home page renders the registration search", async ({ page }) => {
	await page.goto("/");

	await expect(
		page.getByLabel("Vehicle registration plate").first(),
	).toBeVisible();
});
