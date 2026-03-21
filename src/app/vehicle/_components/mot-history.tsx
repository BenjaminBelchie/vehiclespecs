"use client";

import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RouterOutputs } from "~/trpc/react";

type MotData = RouterOutputs["mot"]["getHistory"];
type MotTest = NonNullable<NonNullable<MotData>["motTests"]>[number];
type Defect = NonNullable<
  Extract<MotTest, { dataSource: "DVSA" }>["defects"]
>[number];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDefects(
  test: MotTest,
): NonNullable<Extract<MotTest, { dataSource: "DVSA" }>["defects"]> {
  if ("defects" in test && Array.isArray(test.defects)) {
    return test.defects as Defect[];
  }
  return [];
}

const SEVERITY_ORDER = [
  "DANGEROUS",
  "FAIL",
  "MAJOR",
  "MINOR",
  "ADVISORY",
  "NON SPECIFIC",
  "USER ENTERED",
  "SYSTEM GENERATED",
] as const;

type DefectType = (typeof SEVERITY_ORDER)[number];

const severityStyles: Record<
  DefectType,
  { badge: string; row: string; dot: string }
> = {
  DANGEROUS: {
    badge: "bg-red-100 text-red-700 border border-red-200",
    row: "bg-red-50/60",
    dot: "bg-red-500",
  },
  FAIL: {
    badge: "bg-red-100 text-red-700 border border-red-200",
    row: "bg-red-50/60",
    dot: "bg-red-500",
  },
  MAJOR: {
    badge: "bg-orange-100 text-orange-700 border border-orange-200",
    row: "bg-orange-50/60",
    dot: "bg-orange-400",
  },
  MINOR: {
    badge: "bg-yellow-100 text-yellow-700 border border-yellow-200",
    row: "bg-yellow-50/50",
    dot: "bg-yellow-400",
  },
  ADVISORY: {
    badge: "bg-blue-100 text-blue-700 border border-blue-200",
    row: "bg-blue-50/50",
    dot: "bg-blue-400",
  },
  "NON SPECIFIC": {
    badge: "bg-gray-100 text-gray-600 border border-gray-200",
    row: "bg-gray-50/50",
    dot: "bg-gray-400",
  },
  "USER ENTERED": {
    badge: "bg-gray-100 text-gray-600 border border-gray-200",
    row: "bg-gray-50/50",
    dot: "bg-gray-400",
  },
  "SYSTEM GENERATED": {
    badge: "bg-gray-100 text-gray-600 border border-gray-200",
    row: "bg-gray-50/50",
    dot: "bg-gray-400",
  },
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function RecallBanner({
  status,
}: Readonly<{ status: "Yes" | "No" | "Unknown" | "Unavailable" }>) {
  if (status !== "Yes") return null;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
      <svg
        className="mt-0.5 size-4 shrink-0 text-red-500"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <title>Warning</title>
        <path
          d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div>
        <p className="font-semibold text-red-800 text-sm">
          Outstanding Safety Recall
        </p>
        <p className="mt-0.5 text-red-700 text-xs">
          This vehicle has at least one safety recall that has not yet been
          fixed. Contact a dealer immediately.
        </p>
      </div>
    </div>
  );
}

function DefectList({ defects }: Readonly<{ defects: Defect[] }>) {
  if (defects.length === 0) return null;

  // Group by severity in display order
  const grouped = SEVERITY_ORDER.reduce<Record<string, Defect[]>>(
    (acc, severity) => {
      const items = defects.filter((d) => d.type === severity);
      if (items.length > 0) acc[severity] = items;
      return acc;
    },
    {},
  );

  return (
    <div className="mt-3 space-y-2">
      {Object.entries(grouped).map(([severity, items]) => {
        const style =
          severityStyles[severity as DefectType] ??
          severityStyles["NON SPECIFIC"];
        return (
          <div key={severity}>
            <div className="mb-1 flex items-center gap-1.5">
              <span
                className={`rounded-full px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wide ${style.badge}`}
              >
                {severity}
              </span>
            </div>
            <ul className="space-y-1">
              {items.map((defect, i) => (
                <li
                  className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs ${style.row}`}
                  // biome-ignore lint/suspicious/noArrayIndexKey: defects have no stable ids
                  key={i}
                >
                  <span
                    className={`mt-1 size-1.5 shrink-0 rounded-full ${style.dot}`}
                  />
                  <span className="text-text-primary leading-relaxed">
                    {defect.text ?? "—"}
                  </span>
                  {defect.dangerous && (
                    <span className="ml-auto shrink-0 rounded-full bg-red-100 px-1.5 py-0.5 font-bold text-[9px] text-red-600 uppercase">
                      Dangerous
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function MotTestCard({
  test,
  index,
}: Readonly<{ test: MotTest; index: number }>) {
  const [expanded, setExpanded] = useState(index === 0);
  const passed = test.testResult === "PASSED";
  const defects = getDefects(test);
  const hasDefects = defects.length > 0;

  const criticalCount = defects.filter(
    (d) => d.type === "DANGEROUS" || d.type === "FAIL" || d.type === "MAJOR",
  ).length;
  const advisoryCount = defects.filter((d) => d.type === "ADVISORY").length;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border transition-shadow ${
        passed
          ? "border-green-200 bg-green-50/40"
          : "border-red-200 bg-red-50/40"
      }`}
    >
      {/* Left accent bar */}
      <div
        className={`absolute top-0 left-0 h-full w-1 ${passed ? "bg-green-400" : "bg-red-400"}`}
      />

      <div className="pt-4 pr-4 pb-4 pl-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Pass/Fail badge */}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold text-xs ${
                passed
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {passed ? (
                <svg
                  className="size-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <title>Pass</title>
                  <path
                    d="M4.5 12.75l6 6 9-13.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg
                  className="size-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <title>Fail</title>
                  <path
                    d="M6 18L18 6M6 6l12 12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {test.testResult}
            </span>

            <div>
              <p className="font-display font-semibold text-sm text-text-primary">
                {formatDate(test.completedDate)}
              </p>
              {test.expiryDate && (
                <p className="text-text-secondary text-xs">
                  Expires {formatDate(test.expiryDate)}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Odometer */}
            {test.odometerResultType === "READ" && test.odometerValue && (
              <div className="hidden text-right sm:block">
                <p className="font-display font-semibold text-sm text-text-primary">
                  {Number(test.odometerValue).toLocaleString("en-GB")}
                </p>
                <p className="text-text-tertiary text-xs">
                  {test.odometerUnit === "KM" ? "km" : "miles"}
                </p>
              </div>
            )}

            {/* Data source badge */}
            <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[10px] text-text-secondary uppercase tracking-wider">
              {test.dataSource}
            </span>
          </div>
        </div>

        {/* Defect summary chips */}
        {hasDefects && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {criticalCount > 0 && (
              <span className="rounded-full bg-red-100 px-2.5 py-0.5 font-medium text-red-700 text-xs">
                {criticalCount} issue{criticalCount !== 1 ? "s" : ""}
              </span>
            )}
            {advisoryCount > 0 && (
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 font-medium text-blue-700 text-xs">
                {advisoryCount} advisor{advisoryCount !== 1 ? "ies" : "y"}
              </span>
            )}
            <button
              className="ml-auto flex items-center gap-1 text-text-secondary text-xs transition-colors hover:text-text-primary"
              onClick={() => setExpanded((v) => !v)}
              type="button"
            >
              {expanded ? "Hide" : "Show"} details
              <svg
                className={`size-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <title>Toggle details</title>
                <path
                  d="M19 9l-7 7-7-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Expanded defect list */}
        {expanded && hasDefects && <DefectList defects={defects} />}

        {/* Clean pass */}
        {passed && !hasDefects && (
          <p className="mt-2 text-green-700 text-xs">No defects recorded</p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mileage chart
// ---------------------------------------------------------------------------

function MileageChart({ tests }: Readonly<{ tests: MotTest[] }>) {
  // Build chronological data points from tests that have an odometer reading.
  // The API returns tests newest-first, so we reverse for the chart.
  const rawPoints = tests
    .slice()
    .reverse()
    .filter((t) => t.odometerResultType === "READ" && t.odometerValue != null)
    .map((t) => {
      const date = new Date(t.completedDate);
      return {
        label: date.toLocaleDateString("en-GB", {
          month: "short",
          year: "numeric",
        }),
        mileage: Number(t.odometerValue),
        unit: t.odometerUnit === "KM" ? "km" : "miles",
      };
    });

  // Attach the mileage increase vs the previous data point
  const points = rawPoints.map((p, i) => ({
    ...p,
    increase: i === 0 ? null : p.mileage - (rawPoints[i - 1]?.mileage ?? 0),
  }));

  if (points.length < 2) return null;

  const unit = points[0]?.unit ?? "miles";

  const formatY = (value: number) =>
    value >= 1000 ? `${(value / 1000).toFixed(0)}k` : String(value);

  function CustomTooltip({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: { value: number; payload: { increase: number | null } }[];
    label?: string;
  }) {
    if (!active || !payload?.length) return null;
    const entry = payload[0];
    const mileage = entry?.value;
    const increase = entry?.payload?.increase;
    return (
      <div
        style={{
          background: "rgba(255,255,255,0.97)",
          border: "1px solid rgba(0,0,0,0.08)",
          borderRadius: "10px",
          padding: "10px 14px",
          fontSize: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          minWidth: "140px",
        }}
      >
        <p style={{ color: "#4b6358", fontWeight: 600, marginBottom: 4 }}>
          {label}
        </p>
        <p style={{ color: "#14201a", fontWeight: 700 }}>
          {mileage != null ? mileage.toLocaleString("en-GB") : "—"} {unit}
        </p>
        {increase != null && (
          <p
            style={{
              color: increase >= 0 ? "#16a34a" : "#dc2626",
              fontWeight: 600,
              marginTop: 2,
            }}
          >
            {increase >= 0 ? "+" : ""}
            {increase.toLocaleString("en-GB")} {unit}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="mb-4 font-display font-semibold text-sm text-text-primary">
        Recorded Mileage ({unit})
      </p>
      <ResponsiveContainer height={200} width="100%">
        <LineChart
          data={points}
          margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
        >
          <CartesianGrid
            stroke="rgba(0,0,0,0.06)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            axisLine={false}
            dataKey="label"
            interval="preserveStartEnd"
            tick={{ fontSize: 11, fill: "#8fa89a" }}
            tickLine={false}
          />
          <YAxis
            axisLine={false}
            tick={{ fontSize: 11, fill: "#8fa89a" }}
            tickFormatter={formatY}
            tickLine={false}
            width={36}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            activeDot={{
              r: 6,
              fill: "#16a34a",
              stroke: "#dcfce7",
              strokeWidth: 3,
            }}
            dataKey="mileage"
            dot={{ r: 4, fill: "#16a34a", strokeWidth: 0 }}
            stroke="#16a34a"
            strokeWidth={2.5}
            type="monotone"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <div className="h-6 w-16 rounded-full bg-gray-200" />
        <div className="space-y-1">
          <div className="h-4 w-28 rounded bg-gray-200" />
          <div className="h-3 w-20 rounded bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

export function MotHistory({
  data,
  isLoading,
  isError,
}: Readonly<{
  data?: MotData;
  isLoading: boolean;
  isError: boolean;
}>) {
  const [open, setOpen] = useState(false);
  const tests = data?.motTests ?? [];
  const isNewReg = !data?.motTests;
  const totalTests = tests.length;
  const passCount = tests.filter((t) => t.testResult === "PASSED").length;
  const passRate =
    totalTests > 0 ? Math.round((passCount / totalTests) * 100) : null;

  return (
    <div className="glass-card rounded-3xl">
      {/* Accordion trigger */}
      <button
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 p-6 sm:p-8"
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <h2 className="flex items-center gap-2 font-bold font-display text-lg">
          <svg
            className="size-5 text-brand-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <title>MOT History</title>
            <path
              d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.745 3.745 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.745 3.745 0 013.296-1.043A3.745 3.745 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.745 3.745 0 013.296 1.043 3.745 3.745 0 011.043 3.296A3.745 3.745 0 0121 12z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          MOT History
        </h2>
        <svg
          className={`size-5 shrink-0 text-text-tertiary transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <title>Toggle</title>
          <path
            d="M19 9l-7 7-7-7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Accordion body */}
      {open && (
        <div className="border-border border-t px-6 pt-5 pb-6 sm:px-8 sm:pb-8">
          {/* Loading */}
          {isLoading && (
            <div className="space-y-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}

          {/* Error */}
          {isError && !isLoading && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 text-sm">
              MOT history could not be loaded for this vehicle.
            </div>
          )}

          {/* Data */}
          {data && !isLoading && (
            <div className="space-y-5">
              {/* Recall banner */}
              {data.hasOutstandingRecall && (
                <RecallBanner status={data.hasOutstandingRecall} />
              )}

              {/* New registration — no test history yet */}
              {isNewReg && (
                <div className="rounded-xl border border-border bg-surface px-5 py-4">
                  <p className="font-semibold text-sm text-text-primary">
                    No MOT tests on record
                  </p>
                  <p className="mt-0.5 text-text-secondary text-xs">
                    This vehicle is newly registered and has not yet had an MOT
                    test.
                  </p>
                  {data.motTestDueDate && (
                    <p className="mt-2 font-medium text-brand-600 text-xs">
                      First MOT due: {formatDate(data.motTestDueDate)}
                    </p>
                  )}
                </div>
              )}

              {/* Stats bar */}
              {!isNewReg && totalTests > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-surface px-4 py-3 text-center">
                    <p className="font-bold font-display text-text-primary text-xl">
                      {totalTests}
                    </p>
                    <p className="text-text-tertiary text-xs">Total tests</p>
                  </div>
                  <div className="rounded-xl bg-surface px-4 py-3 text-center">
                    <p className="font-bold font-display text-green-600 text-xl">
                      {passCount}
                    </p>
                    <p className="text-text-tertiary text-xs">Passed</p>
                  </div>
                  <div className="rounded-xl bg-surface px-4 py-3 text-center">
                    <p className="font-bold font-display text-text-primary text-xl">
                      {passRate !== null ? `${passRate}%` : "—"}
                    </p>
                    <p className="text-text-tertiary text-xs">Pass rate</p>
                  </div>
                </div>
              )}

              {/* Mileage chart */}
              {!isNewReg && tests.length > 0 && <MileageChart tests={tests} />}

              {/* Timeline */}
              {!isNewReg && tests.length > 0 && (
                <div className="space-y-3">
                  {tests.map((test, i) => (
                    <MotTestCard
                      index={i}
                      key={
                        test.motTestNumber ??
                        `${test.completedDate}-${test.dataSource}`
                      }
                      test={test}
                    />
                  ))}
                </div>
              )}

              {/* No tests edge case */}
              {!isNewReg && tests.length === 0 && (
                <div className="rounded-xl border border-border bg-surface px-5 py-4">
                  <p className="text-sm text-text-secondary">
                    No MOT test records found.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
