"use client";

import type { RouterOutputs } from "~/trpc/react";

type DvlaData = RouterOutputs["vehicle"]["lookup"];

// YYYY-MM → "Feb 2025"
function formatMonthYear(value?: string | null): string | undefined {
  if (!value) return undefined;
  // Append a day so Date can parse YYYY-MM reliably
  const d = new Date(`${value}-01`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

function DataField({
  label,
  value,
}: Readonly<{ label: string; value?: string | null }>) {
  return (
    <div className="rounded-xl bg-surface px-4 py-3">
      <div className="mb-1 font-medium text-text-tertiary text-xs">{label}</div>
      <div className="truncate font-display font-semibold text-sm">
        {value ?? "—"}
      </div>
    </div>
  );
}

export function DvlaGrid({ data }: Readonly<{ data: NonNullable<DvlaData> }>) {
  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8">
      <h2 className="mb-6 flex items-center gap-2 font-bold font-display text-lg">
        <svg
          className="size-5 text-brand-600"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <title>DVLA Data</title>
          <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
        DVLA Record
      </h2>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <DataField label="Registration" value={data.registrationNumber} />
        <DataField label="Make" value={data.make} />
        <DataField label="Colour" value={data.colour} />
        <DataField label="Fuel Type" value={data.fuelType} />
        <DataField
          label="Engine Capacity"
          value={data.engineCapacity ? `${data.engineCapacity}cc` : undefined}
        />
        <DataField label="Year" value={data.yearOfManufacture?.toString()} />
        <DataField
          label="First Registered"
          value={formatMonthYear(data.monthOfFirstRegistration)}
        />
        <DataField
          label="CO₂ Emissions"
          value={data.co2Emissions ? `${data.co2Emissions} g/km` : undefined}
        />
        <DataField label="Euro Status" value={data.euroStatus} />
        <DataField label="Wheelplan" value={data.wheelplan} />
        <DataField label="Type Approval" value={data.typeApproval} />
        <DataField
          label="Marked for Export"
          value={data.markedForExport ? "Yes" : "No"}
        />
      </div>
    </div>
  );
}
