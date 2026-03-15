import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createCaller } from "~/server/api/root";
import { createTRPCContext } from "~/server/api/trpc";
import { headers } from "next/headers";
import { GarageClient } from "./garage-client";

export const metadata: Metadata = {
  title: "My Garage — VehicleSpecs",
  description: "View and manage your saved vehicles.",
};

export default async function GaragePage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const ctx = await createTRPCContext({ headers: await headers() });
  const caller = createCaller(ctx);
  const savedCars = await caller.garage.list();

  return <GarageClient initialCars={savedCars} />;
}
