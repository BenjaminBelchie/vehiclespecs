import { canonicalMot, canonicalVehicle, REGS } from "./support/data";
import { expect, test } from "./support/fixtures";
import { seedDvlaCache, seedMotCache } from "./support/seed";

test.beforeEach(async ({ db }) => {
	await seedDvlaCache(db, canonicalVehicle);
	await seedMotCache(db, REGS.canonical, canonicalMot);
});

test("saving a vehicle puts it in the garage and removing it empties it", async ({
	page,
}) => {
	await page.goto(`/vehicle?reg=${REGS.canonical}`);

	await page.getByRole("button", { name: "Save to Garage" }).click();

	// The button's label flips to "Remove from Garage" while hovered, and
	// Playwright leaves the pointer over it after a click.
	await page.mouse.move(0, 0);
	await expect(
		page.getByRole("button", { name: "Saved to Garage" }),
	).toBeVisible();

	await page.getByRole("link", { name: "My Garage" }).click();
	await expect(page).toHaveURL("/garage");
	await expect(page.getByText("1 vehicle saved")).toBeVisible();
	await expect(
		page.getByRole("heading", { name: "FORD", exact: false }),
	).toBeVisible();
	await expect(page.getByText(REGS.canonical)).toBeVisible();
	await expect(page.getByText("Blue · 2018")).toBeVisible();

	await page.getByRole("link", { name: "View Profile" }).click();
	await expect(page).toHaveURL(new RegExp(`reg=${REGS.canonical}`));
	await page.mouse.move(0, 0);
	await expect(
		page.getByRole("button", { name: "Saved to Garage" }),
	).toBeVisible();

	await page.goto("/garage");
	await page.getByRole("button", { name: "Remove" }).click();

	await expect(page.getByText("Your garage is empty")).toBeVisible();
});

test("the garage starts empty for a user with no saved cars", async ({
	page,
	db: _db,
}) => {
	await page.goto("/garage");

	await expect(page.getByText("Your garage is empty")).toBeVisible();
	await expect(
		page.getByRole("link", { name: "Look Up a Vehicle" }),
	).toBeVisible();
});

test.describe("signed out", () => {
	test.use({ storageState: { cookies: [], origins: [] } });

	test("the vehicle page offers sign-in instead of save", async ({ page }) => {
		await page.goto(`/vehicle?reg=${REGS.canonical}`);

		await expect(
			page.getByRole("button", { name: "Sign in to Save" }),
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Save to Garage" }),
		).toBeHidden();
	});

	test("the garage redirects home", async ({ page }) => {
		await page.goto("/garage");

		await expect(page).toHaveURL("/");
	});
});
