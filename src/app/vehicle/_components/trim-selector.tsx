"use client";

import { api, type RouterOutputs } from "~/trpc/react";

type SpecsList = RouterOutputs["spec"]["listByMakeAndYear"];
type SpecsQueryResult = Omit<
  ReturnType<typeof api.spec.listByMakeAndYear.useQuery>,
  "data"
> & { data: SpecsList | undefined };

type SpecByIdData = RouterOutputs["spec"]["getById"];
type SpecByIdResult = Omit<
  ReturnType<typeof api.spec.getById.useQuery>,
  "data"
> & { data: SpecByIdData | undefined };

function SpecField({
  label,
  value,
}: Readonly<{ label: string; value?: string | null }>) {
  if (!value) return null;
  return (
    <div>
      <div className="font-medium text-text-tertiary text-xs">{label}</div>
      <div className="font-semibold text-sm">{value}</div>
    </div>
  );
}

type VehicleSpecData = NonNullable<SpecByIdResult["data"]>;

function SelectedSpecDetails({ spec }: Readonly<{ spec: VehicleSpecData }>) {
  return (
    <div className="mt-6 animate-rise rounded-2xl border border-brand-100 bg-brand-100/30 p-6">
      <h3 className="mb-4 font-bold font-display text-base">
        {spec.make} {spec.model} {spec.trimName}
      </h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <SpecField label="Body Style" value={spec.bodyStyle} />
        <SpecField label="Engine" value={spec.engineDescription} />
        <SpecField
          label="Power"
          value={spec.powerBhp ? `${spec.powerBhp} bhp` : null}
        />
        <SpecField
          label="Torque"
          value={spec.torqueNm ? `${spec.torqueNm} Nm` : null}
        />
        <SpecField
          label="0–60 mph"
          value={spec.zeroToSixty ? `${spec.zeroToSixty}s` : null}
        />
        <SpecField
          label="Top Speed"
          value={spec.topSpeedMph ? `${spec.topSpeedMph} mph` : null}
        />
        <SpecField label="Transmission" value={spec.transmission} />
        <SpecField label="Drivetrain" value={spec.drivetrain} />
        <SpecField label="Fuel Type" value={spec.fuelType} />
        <SpecField
          label="Economy"
          value={spec.combinedMpg ? `${spec.combinedMpg} mpg` : null}
        />
        <SpecField label="Doors" value={spec.doors?.toString()} />
        <SpecField label="Seats" value={spec.seats?.toString()} />
        <SpecField
          label="Kerb Weight"
          value={spec.kerbWeightKg ? `${spec.kerbWeightKg} kg` : null}
        />
        <SpecField
          label="Insurance Group"
          value={spec.insuranceGroup?.toString()}
        />
        <SpecField
          label="CO₂"
          value={spec.co2Gkm ? `${spec.co2Gkm} g/km` : null}
        />
        <SpecField
          label="Price When New"
          value={
            spec.priceWhenNewGbp
              ? `£${spec.priceWhenNewGbp.toLocaleString()}`
              : null
          }
        />
      </div>
    </div>
  );
}

function TrimSelectorBody({
  make,
  yearOfManufacture,
  specsQuery,
  selectedSpecId,
  setSelectedSpecId,
  selectedSpec,
}: Readonly<{
  make?: string;
  yearOfManufacture?: number;
  specsQuery: SpecsQueryResult;
  selectedSpecId: number | null;
  setSelectedSpecId: (id: number | null) => void;
  selectedSpec: SpecByIdResult;
}>) {
  if (!make || !yearOfManufacture) {
    return (
      <p className="text-sm text-text-tertiary italic">
        Trim data is not available — DVLA did not return a make or year for this
        vehicle.
      </p>
    );
  }

  if (specsQuery.isLoading) {
    return (
      <div className="flex items-center gap-3 py-4">
        <div className="size-5 animate-spin rounded-full border-2 border-brand-100 border-t-brand-600" />
        <span className="text-sm text-text-secondary">
          Loading available trims...
        </span>
      </div>
    );
  }

  if (!specsQuery.data || specsQuery.data.length === 0) {
    return (
      <div className="rounded-xl bg-surface px-6 py-8 text-center">
        <p className="font-medium text-sm text-text-secondary">
          No trims available for <span className="font-bold">{make}</span> (
          {yearOfManufacture})
        </p>
        <p className="mt-1 text-text-tertiary text-xs">
          We&rsquo;re constantly expanding our spec database.
        </p>
      </div>
    );
  }

  return (
    <>
      <select
        className="w-full cursor-pointer rounded-xl border border-border bg-white px-4 py-3.5 font-sans text-sm text-text-primary outline-none transition-all duration-200 focus:border-brand-600/30 focus:ring-2 focus:ring-brand-600/10"
        onChange={(e) => {
          const val = e.target.value;
          setSelectedSpecId(val ? Number(val) : null);
        }}
        value={selectedSpecId ?? ""}
      >
        <option value="">Choose a trim level...</option>
        {specsQuery.data.map((spec) => (
          <option key={spec.id} value={spec.id}>
            {spec.model} {spec.trimName}
            {spec.engineDescription ? ` — ${spec.engineDescription}` : ""}
          </option>
        ))}
      </select>

      {selectedSpec.data && <SelectedSpecDetails spec={selectedSpec.data} />}

      {selectedSpecId !== null && selectedSpec.isLoading && (
        <div className="mt-6 flex items-center gap-3 py-4">
          <div className="size-5 animate-spin rounded-full border-2 border-brand-100 border-t-brand-600" />
          <span className="text-sm text-text-secondary">
            Loading spec details...
          </span>
        </div>
      )}
    </>
  );
}

export function TrimSelector({
  make,
  yearOfManufacture,
  specsQuery,
  selectedSpecId,
  setSelectedSpecId,
}: Readonly<{
  make?: string;
  yearOfManufacture?: number;
  specsQuery: SpecsQueryResult;
  selectedSpecId: number | null;
  setSelectedSpecId: (id: number | null) => void;
}>) {
  const selectedSpec = api.spec.getById.useQuery(
    { id: selectedSpecId ?? 0 },
    { enabled: selectedSpecId !== null },
  );

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8">
      <h2 className="mb-2 flex items-center gap-2 font-bold font-display text-lg">
        <svg
          className="size-5 text-accent-600"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <title>Select Trim</title>
          <path d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Select Your Trim
      </h2>
      <p className="mb-6 text-sm text-text-secondary">
        Choose the exact specification of your vehicle for detailed trim data.
      </p>

      <TrimSelectorBody
        make={make}
        selectedSpec={selectedSpec}
        selectedSpecId={selectedSpecId}
        setSelectedSpecId={setSelectedSpecId}
        specsQuery={specsQuery}
        yearOfManufacture={yearOfManufacture}
      />
    </div>
  );
}
