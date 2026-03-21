"use client";

function daysUntil(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const expiry = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil(
    (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
}

function formatDate(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const day = d.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  const month = d.toLocaleDateString("en-GB", { month: "short" });
  const year = d.getFullYear();
  return `${day}${suffix} ${month} ${year}`;
}

type StatusVariant = "green" | "yellow" | "red";

const statusStyles: Record<
  StatusVariant,
  {
    card: string;
    iconWrap: string;
    heading: string;
    statusText: string;
    meta: string;
    dot: string;
  }
> = {
  green: {
    card: "border-green-200 bg-green-50",
    iconWrap: "bg-green-100 text-green-600",
    heading: "text-green-700",
    statusText: "text-green-900",
    meta: "text-green-700",
    dot: "bg-green-500",
  },
  yellow: {
    card: "border-yellow-200 bg-yellow-50",
    iconWrap: "bg-yellow-100 text-yellow-600",
    heading: "text-yellow-700",
    statusText: "text-yellow-900",
    meta: "text-yellow-700",
    dot: "bg-yellow-500",
  },
  red: {
    card: "border-red-200 bg-red-50",
    iconWrap: "bg-red-100 text-red-600",
    heading: "text-red-700",
    statusText: "text-red-900",
    meta: "text-red-700",
    dot: "bg-red-500",
  },
};

function StatusCard({
  title,
  status,
  dateLabel,
  dateValue,
  variant,
  icon,
}: Readonly<{
  title: string;
  status: string;
  dateLabel: string;
  dateValue?: string | null;
  variant: StatusVariant;
  icon: React.ReactNode;
}>) {
  const days = daysUntil(dateValue);
  const s = statusStyles[variant];

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 ${s.card}`}>
      <div className="mb-4 flex items-center gap-3">
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${s.iconWrap}`}
        >
          {icon}
        </div>
        <span
          className={`font-semibold text-xs uppercase tracking-wide ${s.heading}`}
        >
          {title}
        </span>
      </div>
      <div className={`mb-2 flex items-center gap-2.5 ${s.statusText}`}>
        <span
          className={`inline-block size-2.5 shrink-0 rounded-full ${s.dot}`}
        />
        <span className="font-bold font-display text-2xl">{status}</span>
      </div>
      {dateValue && (
        <p className={`text-xs ${s.meta}`}>
          {dateLabel}: {formatDate(dateValue) ?? dateValue}
          {days !== null && days >= 0 && (
            <span className="ml-1.5 font-medium">
              (
              {days === 0
                ? "expires today"
                : `${days} day${days !== 1 ? "s" : ""} remaining`}
              )
            </span>
          )}
          {days !== null && days < 0 && (
            <span className="ml-1.5 font-medium">
              (expired {Math.abs(days)} day{Math.abs(days) !== 1 ? "s" : ""}{" "}
              ago)
            </span>
          )}
        </p>
      )}
    </div>
  );
}

export function TaxStatusCard({
  taxStatus,
  taxDueDate,
}: Readonly<{ taxStatus?: string | null; taxDueDate?: string | null }>) {
  const days = daysUntil(taxDueDate);

  let variant: StatusVariant = "red";
  if (taxStatus === "Taxed") {
    variant = days !== null && days <= 30 ? "yellow" : "green";
  } else if (taxStatus === "SORN") {
    variant = "yellow";
  }

  return (
    <StatusCard
      dateLabel="Due"
      dateValue={taxDueDate}
      icon={
        <svg
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <title>Tax</title>
          <path d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
      }
      status={taxStatus ?? "Unknown"}
      title="Tax Status"
      variant={variant}
    />
  );
}

export function MotStatusCard({
  motStatus,
  motExpiryDate,
}: Readonly<{ motStatus?: string | null; motExpiryDate?: string | null }>) {
  const days = daysUntil(motExpiryDate);

  let variant: StatusVariant = "red";
  if (motStatus === "Valid") {
    variant = days !== null && days <= 30 ? "yellow" : "green";
  }

  return (
    <StatusCard
      dateLabel="Expires"
      dateValue={motExpiryDate}
      icon={
        <svg
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <title>MOT</title>
          <path d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.745 3.745 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.745 3.745 0 013.296-1.043A3.745 3.745 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.745 3.745 0 013.296 1.043 3.745 3.745 0 011.043 3.296A3.745 3.745 0 0121 12z" />
        </svg>
      }
      status={motStatus ?? "Unknown"}
      title="MOT Status"
      variant={variant}
    />
  );
}
