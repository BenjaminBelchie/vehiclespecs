"use client";

import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, type RouterOutputs } from "~/trpc/react";

type SavedCarWithSpec = RouterOutputs["garage"]["list"][number];

export function GarageClient({
  initialCars,
}: Readonly<{ initialCars: SavedCarWithSpec[] }>) {
  const router = useRouter();

  const listQuery = api.garage.list.useQuery(undefined, {
    initialData: initialCars,
  });

  const removeMutation = api.garage.remove.useMutation({
    onSuccess: () => listQuery.refetch(),
  });

  const cars = listQuery.data ?? [];

  return (
    <div className="min-h-screen bg-surface font-sans text-text-primary">
      {/* Ambient blobs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-6 lg:px-12">
        <Link
          className="font-display font-extrabold text-xl tracking-tight"
          href="/"
        >
          Vehicle<span className="gradient-text">Specs</span>
        </Link>
        <div className="flex items-center gap-4">
          <Show when="signed-out">
            <SignInButton>
              <button
                className="font-medium text-sm text-text-secondary transition-colors duration-300 hover:text-brand-600"
                type="button"
              >
                Sign In
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Link
              className="font-medium text-sm text-text-secondary transition-colors duration-300 hover:text-brand-600"
              href="/garage"
            >
              My Garage
            </Link>
            <UserButton />
          </Show>
        </div>
      </nav>

      {/* Main content */}
      <main className="relative z-5 mx-auto max-w-240 px-6 pt-8 pb-24 lg:px-12">
        {/* Page header */}
        <div className="mb-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 font-bold font-display text-sm uppercase tracking-widest shadow-sm backdrop-blur-[10px]">
            <svg
              className="size-4 text-brand-600"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <title>Garage</title>
              <path d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
            </svg>
            My Garage
          </div>
          <h1 className="font-display font-extrabold text-[clamp(1.8rem,4vw,3rem)] leading-tight tracking-tight">
            Your <span className="gradient-text">Saved Vehicles</span>
          </h1>
          {cars.length > 0 && (
            <p className="mt-2 text-text-secondary">
              {cars.length} vehicle{cars.length !== 1 ? "s" : ""} saved
            </p>
          )}
        </div>

        {/* Empty state */}
        {cars.length === 0 && (
          <div className="mx-auto max-w-md rounded-3xl border border-dashed border-border bg-card/60 px-8 py-16 text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-brand-100">
              <svg
                className="size-8 text-brand-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <title>Empty garage</title>
                <path d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
              </svg>
            </div>
            <h2 className="mb-2 font-bold font-display text-lg">
              Your garage is empty
            </h2>
            <p className="mb-6 text-sm text-text-secondary">
              Search for a vehicle and hit &ldquo;Save to Garage&rdquo; to keep
              track of your cars here.
            </p>
            <Link
              className="inline-block rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-sm text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-500 hover:shadow-[0_4px_15px_rgba(22,163,74,0.3)]"
              href="/"
            >
              Look Up a Vehicle
            </Link>
          </div>
        )}

        {/* Cars grid */}
        {cars.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((car) => (
              <GarageCard
                car={car}
                key={car.id}
                onRemove={() =>
                  removeMutation.mutate({ registration: car.registration })
                }
                removing={
                  removeMutation.isPending &&
                  removeMutation.variables?.registration === car.registration
                }
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function GarageCard({
  car,
  onRemove,
  removing,
}: Readonly<{
  car: SavedCarWithSpec;
  onRemove: () => void;
  removing: boolean;
}>) {
  const spec = car.selectedSpec;
  const title = [car.makeSnapshot, spec?.model ?? car.modelSnapshot]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="glass-card animate-rise flex flex-col rounded-2xl p-5">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 font-bold font-display text-xs uppercase tracking-widest">
            <span className="inline-block size-2 rounded-full bg-brand-500" />
            {car.registration}
          </div>
          <h2 className="mt-2 font-display font-bold text-lg leading-tight">
            {title || car.registration}
          </h2>
          {(car.colourSnapshot ?? car.yearSnapshot) && (
            <p className="mt-0.5 text-sm text-text-secondary">
              {[car.colourSnapshot, car.yearSnapshot]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>
      </div>

      {/* Spec pill */}
      {spec && (
        <div className="mb-4 rounded-xl bg-brand-100/40 px-3 py-2">
          <p className="font-medium text-xs text-brand-600">
            {spec.trimName}
            {spec.engineDescription ? ` · ${spec.engineDescription}` : ""}
          </p>
        </div>
      )}

      <div className="mt-auto flex items-center gap-2 pt-2">
        <Link
          className="flex-1 rounded-xl bg-brand-600 px-4 py-2.5 text-center font-semibold text-sm text-white transition-all hover:-translate-y-0.5 hover:bg-brand-500"
          href={`/vehicle?reg=${encodeURIComponent(car.registration)}${spec ? `&spec=${spec.id}` : ""}`}
        >
          View Profile
        </Link>
        <button
          className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text-secondary transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={removing}
          onClick={onRemove}
          type="button"
        >
          {removing ? (
            <span className="inline-block size-4 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
          ) : (
            <svg
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <title>Remove</title>
              <path d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
