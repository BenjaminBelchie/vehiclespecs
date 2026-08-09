import { motFailVehicle, REGS } from "./support/data";
import { expect, test } from "./support/fixtures";
import { seedDvlaCache } from "./support/seed";

test("an unknown registration shows the not-found state", async ({
	page,
	db: _db,
}) => {
	await page.goto(`/vehicle?reg=${REGS.notFound}`);

	await expect(
		page.getByRole("heading", { name: "Vehicle Not Found" }),
	).toBeVisible();
	await expect(page.getByRole("link", { name: "Try Again" })).toBeVisible();
});

test("an over-length registration is rejected before any lookup", async ({
	page,
	db: _db,
}) => {
	await page.goto(`/vehicle?reg=${REGS.tooLong}`);

	await expect(
		page.getByRole("heading", { name: "Invalid Registration" }),
	).toBeVisible();
});

test("the vehicle page redirects home when no registration is given", async ({
	page,
	db: _db,
}) => {
	await page.goto("/vehicle");

	await expect(page).toHaveURL("/");
	await expect(
		page.getByLabel("Vehicle registration plate").first(),
	).toBeVisible();
});

test("a failing MOT lookup does not break the vehicle page", async ({
	page,
	db,
}) => {
	await seedDvlaCache(db, motFailVehicle);

	await page.goto(`/vehicle?reg=${REGS.motFail}`);

	await expect(page.getByRole("heading", { name: "HONDA" })).toBeVisible();

	await page.getByRole("button", { name: /MOT History/ }).click();
	await expect(
		page.getByText("MOT history could not be loaded for this vehicle."),
	).toBeVisible();
});
