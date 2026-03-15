"use client";

import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, type RouterOutputs } from "~/trpc/react";

export function VehicleLookup({
	registration,
}: Readonly<{ registration: string }>) {
	const router = useRouter();
	const [selectedSpecId, setSelectedSpecId] = useState<number | null>(null);

	const vehicleQuery = api.vehicle.lookup.useQuery(
		{ registrationNumber: registration },
		{ retry: false },
	);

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
						<SignUpButton>
							<button
								className="rounded-full bg-brand-600 px-6 py-2.5 font-sans font-semibold text-sm text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-500 hover:shadow-[0_4px_15px_rgba(22,163,74,0.3)]"
								type="button"
							>
								Sign Up
							</button>
						</SignUpButton>
					</Show>
					<Show when="signed-in">
						<UserButton />
					</Show>
				</div>
			</nav>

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
						</div>

						{/* DVLA data grid */}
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
								<DataField
									label="Registration"
									value={vehicleQuery.data.registrationNumber}
								/>
								<DataField label="Make" value={vehicleQuery.data.make} />
								<DataField label="Colour" value={vehicleQuery.data.colour} />
								<DataField
									label="Fuel Type"
									value={vehicleQuery.data.fuelType}
								/>
								<DataField
									label="Engine Capacity"
									value={
										vehicleQuery.data.engineCapacity
											? `${vehicleQuery.data.engineCapacity}cc`
											: undefined
									}
								/>
								<DataField
									label="Year"
									value={vehicleQuery.data.yearOfManufacture?.toString()}
								/>
								<DataField
									label="First Registered"
									value={vehicleQuery.data.monthOfFirstRegistration}
								/>
								<DataField
									label="Tax Status"
									value={vehicleQuery.data.taxStatus}
								/>
								<DataField
									label="Tax Due"
									value={vehicleQuery.data.taxDueDate}
								/>
								<DataField
									label="MOT Status"
									value={vehicleQuery.data.motStatus}
								/>
								<DataField
									label="MOT Expires"
									value={vehicleQuery.data.motExpiryDate}
								/>
								<DataField
									label="CO₂ Emissions"
									value={
										vehicleQuery.data.co2Emissions
											? `${vehicleQuery.data.co2Emissions} g/km`
											: undefined
									}
								/>
								<DataField
									label="Euro Status"
									value={vehicleQuery.data.euroStatus}
								/>
								<DataField
									label="Wheelplan"
									value={vehicleQuery.data.wheelplan}
								/>
								<DataField
									label="Type Approval"
									value={vehicleQuery.data.typeApproval}
								/>
								<DataField
									label="Marked for Export"
									value={vehicleQuery.data.markedForExport ? "Yes" : "No"}
								/>
							</div>
						</div>

						{/* Trim selector */}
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

type SpecsList = RouterOutputs["spec"]["listByMakeAndYear"];
type SpecsQueryResult = Omit<
	ReturnType<typeof api.spec.listByMakeAndYear.useQuery>,
	"data"
> & { data: SpecsList | undefined };

function TrimSelector({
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

type SpecByIdData = RouterOutputs["spec"]["getById"];
type SpecByIdResult = Omit<
	ReturnType<typeof api.spec.getById.useQuery>,
	"data"
> & { data: SpecByIdData | undefined };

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
