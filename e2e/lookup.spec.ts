import {
	canonicalMot,
	canonicalVehicle,
	REGS,
	secondVehicle,
} from "./support/data";
import { expect, test } from "./support/fixtures";
import { seedDvlaCache, seedMotCache } from "./support/seed";

test.beforeEach(async ({ db }) => {
	await seedDvlaCache(db, canonicalVehicle);
	await seedMotCache(db, REGS.canonical, canonicalMot);
	await seedDvlaCache(db, secondVehicle);
});

test("searching from the home page normalises the registration", async ({
	page,
}) => {
	await page.goto("/");

	await page.getByLabel("Vehicle registration plate").first().fill("ab12 cde");
	await page
		.getByRole("button", { name: /Look Up/ })
		.first()
		.click();

	await expect(page).toHaveURL(`/vehicle?reg=${REGS.canonical}`);
});

test("the vehicle page renders the DVLA record and status cards", async ({
	page,
}) => {
	await page.goto(`/vehicle?reg=${REGS.canonical}`);

	await expect(page.getByRole("heading", { name: "FORD" })).toBeVisible();
	await expect(page.getByText("Blue · 2018")).toBeVisible();

	await expect(page.getByText("Tax Status")).toBeVisible();
	await expect(page.getByText("Taxed")).toBeVisible();
	await expect(page.getByText("MOT Status")).toBeVisible();
	await expect(page.getByText("Valid")).toBeVisible();

	await expect(
		page.getByRole("heading", { name: /DVLA Record/ }),
	).toBeVisible();
	await expect(page.getByText("1499cc")).toBeVisible();
	await expect(page.getByText("120 g/km")).toBeVisible();
	await expect(page.getByText("EURO 6")).toBeVisible();
});

test("MOT history expands to show the seeded tests", async ({ page }) => {
	await page.goto(`/vehicle?reg=${REGS.canonical}`);

	// The section is an accordion, collapsed on load.
	await page.getByRole("button", { name: /MOT History/ }).click();

	await expect(page.getByText("Total tests")).toBeVisible();
	// getByText("PASSED") is a case-insensitive substring match, so it also
	// matches the "Passed" stat label elsewhere on the page — a case-sensitive
	// regex disambiguates from the all-caps badge text.
	await expect(page.getByText(/PASSED/)).toBeVisible();
	await expect(page.getByText("FAILED")).toBeVisible();
	await expect(page.getByText("48,210")).toBeVisible();
});

test("the trim selector shows its empty state when no specs match", async ({
	page,
}) => {
	await page.goto(`/vehicle?reg=${REGS.canonical}`);

	await expect(page.getByText(/No trims available for/)).toBeVisible();
});

test("the mini search bar looks up a different vehicle", async ({ page }) => {
	await page.goto(`/vehicle?reg=${REGS.canonical}`);
	await expect(page.getByRole("heading", { name: "FORD" })).toBeVisible();

	const search = page.getByLabel("Search another registration");
	await search.fill(REGS.second);
	await page.getByRole("button", { name: "Search" }).click();

	await expect(page).toHaveURL(`/vehicle?reg=${REGS.second}`);
	await expect(page.getByRole("heading", { name: "TOYOTA" })).toBeVisible();

	await page.getByRole("button", { name: /MOT History/ }).click();
	// Only the stub returns an empty motTests array for an unseeded plate; a
	// live DVSA call would return real tests or an error, not this text.
	await expect(page.getByText("No MOT test records found.")).toBeVisible();
});
