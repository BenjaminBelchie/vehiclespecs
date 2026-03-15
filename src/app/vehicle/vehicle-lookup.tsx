"use client";

import { Show } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { api } from "~/trpc/react";
import { VehicleNav } from "./_components/vehicle-nav";
import { SaveButton, SignInToSaveButton } from "./_components/save-button";
import { TaxStatusCard, MotStatusCard } from "./_components/status-cards";
import { DvlaGrid } from "./_components/dvla-grid";
import { TrimSelector } from "./_components/trim-selector";

export function VehicleLookup({
  registration,
}: Readonly<{ registration: string }>) {
  const router = useRouter();
  const [selectedSpecId, setSelectedSpecId] = useState<number | null>(null);

  const { isSignedIn } = useAuth();

  const vehicleQuery = api.vehicle.lookup.useQuery(
    { registrationNumber: registration },
    { retry: false },
  );

  const isSavedQuery = api.garage.isSaved.useQuery(
    { registration },
    { enabled: !!isSignedIn },
  );

  const garageCountQuery = api.garage.count.useQuery(undefined, {
    enabled: !!isSignedIn,
  });

  const saveMutation = api.garage.save.useMutation({
    onSuccess: () => {
      void isSavedQuery.refetch();
      void garageCountQuery.refetch();
    },
  });

  const removeMutation = api.garage.remove.useMutation({
    onSuccess: () => {
      void isSavedQuery.refetch();
      void garageCountQuery.refetch();
    },
  });

  function handleSaveToggle() {
    if (!vehicleQuery.data) return;
    if (isSavedQuery.data?.saved) {
      removeMutation.mutate({ registration });
    } else {
      saveMutation.mutate({
        registration,
        makeSnapshot: vehicleQuery.data.make ?? null,
        yearSnapshot: vehicleQuery.data.yearOfManufacture ?? null,
        colourSnapshot: vehicleQuery.data.colour ?? null,
        selectedSpecId: selectedSpecId ?? null,
      });
    }
  }

  const specsQuery = api.spec.listByMakeAndYear.useQuery(
    {
      make: vehicleQuery.data?.make ?? "",
      year: vehicleQuery.data?.yearOfManufacture ?? 0,
    },
    {
      enabled:
        !!vehicleQuery.data?.make && !!vehicleQuery.data?.yearOfManufacture,
    },
  );

  function handleNewSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const newReg = (form.get("reg") as string)
      .replaceAll(/\s/g, "")
      .toUpperCase();
    if (newReg) {
      router.push(`/vehicle?reg=${encodeURIComponent(newReg)}`);
    }
  }

  return (
    <div className="min-h-screen bg-surface font-sans text-text-primary">
      {/* Ambient blobs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
      </div>

      <VehicleNav />

      {/* Main content */}
      <main className="relative z-5 mx-auto max-w-[960px] px-6 pt-8 pb-24 lg:px-12">
        {/* Mini search bar */}
        <form
          className="mx-auto mb-12 flex max-w-[420px] items-stretch overflow-hidden rounded-xl border border-border bg-card shadow-sm backdrop-blur-[10px]"
          onSubmit={handleNewSearch}
        >
          <input
            aria-label="Search another registration"
            className="min-w-0 flex-1 border-none bg-transparent px-4 py-3 font-display font-semibold text-sm uppercase tracking-wider outline-none placeholder:font-normal placeholder:text-text-tertiary placeholder:normal-case placeholder:tracking-normal"
            defaultValue={registration}
            maxLength={8}
            name="reg"
            placeholder="AB12 CDE"
            type="text"
          />
          <button
            className="gradient-brand shrink-0 px-5 py-3 font-sans font-semibold text-sm text-white transition-opacity hover:opacity-90"
            type="submit"
          >
            Search
          </button>
        </form>

        {/* Loading state */}
        {vehicleQuery.isLoading && (
          <div className="flex flex-col items-center gap-4 py-24">
            <div className="size-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
            <p className="font-medium text-text-secondary">
              Looking up{" "}
              <span className="font-bold font-display uppercase">
                {registration}
              </span>
              ...
            </p>
          </div>
        )}

        {/* Error state */}
        {vehicleQuery.isError && (
          <div className="mx-auto max-w-md rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-red-100">
              <svg
                className="size-6 text-red-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <title>Error</title>
                <path d="M12 9v4m0 4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
              </svg>
            </div>
            <h2 className="mb-2 font-bold font-display text-lg text-red-900">
              <ErrorTitle code={vehicleQuery.error.data?.code} />
            </h2>
            <p className="text-red-700 text-sm">{vehicleQuery.error.message}</p>
            <Link
              className="mt-6 inline-block rounded-full bg-red-600 px-6 py-2.5 font-semibold text-sm text-white transition-colors hover:bg-red-700"
              href="/"
            >
              Try Again
            </Link>
          </div>
        )}

        {/* Success state */}
        {vehicleQuery.data && (
          <div className="animate-rise space-y-8">
            {/* Vehicle header */}
            <div className="text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 font-bold font-display text-sm uppercase tracking-widest shadow-sm backdrop-blur-[10px]">
                <span className="inline-block size-2.5 rounded-full bg-brand-500" />
                {registration}
              </div>
              <h1 className="font-display font-extrabold text-[clamp(1.8rem,4vw,3rem)] leading-tight tracking-tight">
                {vehicleQuery.data.make && (
                  <span className="gradient-text">
                    {vehicleQuery.data.make}
                  </span>
                )}
              </h1>
              {vehicleQuery.data.colour && (
                <p className="mt-1 text-text-secondary">
                  {vehicleQuery.data.colour} &middot;{" "}
                  {vehicleQuery.data.yearOfManufacture}
                </p>
              )}
              {/* Save to Garage */}
              <div className="mt-4 flex justify-center">
                <Show when="signed-in">
                  <SaveButton
                    isSaved={isSavedQuery.data?.saved ?? false}
                    loading={
                      saveMutation.isPending ||
                      removeMutation.isPending ||
                      isSavedQuery.isLoading
                    }
                    onToggle={handleSaveToggle}
                  />
                </Show>
                <Show when="signed-out">
                  <SignInToSaveButton />
                </Show>
              </div>
            </div>

            {/* Status cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TaxStatusCard
                taxStatus={vehicleQuery.data.taxStatus}
                taxDueDate={vehicleQuery.data.taxDueDate}
              />
              <MotStatusCard
                motStatus={vehicleQuery.data.motStatus}
                motExpiryDate={vehicleQuery.data.motExpiryDate}
              />
            </div>

            <DvlaGrid data={vehicleQuery.data} />

            <TrimSelector
              make={vehicleQuery.data.make}
              selectedSpecId={selectedSpecId}
              setSelectedSpecId={setSelectedSpecId}
              specsQuery={specsQuery}
              yearOfManufacture={vehicleQuery.data.yearOfManufacture}
            />
          </div>
        )}
      </main>
    </div>
  );
}

function ErrorTitle({ code }: Readonly<{ code?: string }>) {
  if (code === "NOT_FOUND") return <>Vehicle Not Found</>;
  if (code === "BAD_REQUEST") return <>Invalid Registration</>;
  return <>Something Went Wrong</>;
}
