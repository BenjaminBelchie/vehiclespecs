import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { VehicleLookup } from "./vehicle-lookup";

export const metadata: Metadata = {
	title: "Vehicle Lookup — VehicleSpecs",
	description: "View full DVLA data and select your trim for any UK vehicle.",
};

export default async function VehiclePage({
	searchParams,
}: Readonly<{
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}>) {
	const params = await searchParams;
	const reg = typeof params.reg === "string" ? params.reg.trim() : "";

	if (!reg) {
		redirect("/");
	}

	return <VehicleLookup registration={reg} />;
}
