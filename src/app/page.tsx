import { ArrowUpRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FeatureCard } from "~/app/_components/feature-card";
import { SectionHeader } from "~/app/_components/section-header";
import { StepCard } from "~/app/_components/step-card";

export const metadata: Metadata = {
	title: "VehicleSpecs — Your Vehicle, Understood",
	description:
		"Free UK vehicle lookup. Enter a reg plate and discover specs, MOT history, and more. Powered by DVLA and DVSA.",
	icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function LandingPage() {
	return (
		<div className="min-h-screen overflow-x-hidden bg-surface font-sans text-text-primary">
			{/* Ambient background blobs */}
			<div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
				<div className="blob blob-1" />
				<div className="blob blob-2" />
				<div className="blob blob-3" />
			</div>

			{/* Nav */}
			<nav className="relative z-10 flex items-center justify-between px-6 py-6 lg:px-12">
				<div className="font-display font-extrabold text-xl tracking-tight">
					Vehicle<span className="gradient-text">Specs</span>
				</div>
				<div className="flex items-center gap-8">
					<ul className="hidden gap-8 sm:flex">
						<li>
							<a
								className="font-medium text-sm text-text-secondary transition-colors duration-300 hover:text-brand-600"
								href="#features"
							>
								Features
							</a>
						</li>
						<li>
							<a
								className="font-medium text-sm text-text-secondary transition-colors duration-300 hover:text-brand-600"
								href="#how"
							>
								How It Works
							</a>
						</li>
					</ul>
					<button
						className="rounded-full bg-brand-600 px-6 py-2.5 font-sans font-semibold text-sm text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-500 hover:shadow-[0_4px_15px_rgba(22,163,74,0.3)]"
						type="button"
					>
						Look Up
					</button>
				</div>
			</nav>

			{/* Hero */}
			<section className="relative z-5 mx-auto max-w-[1200px] px-6 pt-24 pb-16 text-center lg:px-12">
				<div className="mb-10 inline-flex animate-rise items-center gap-2 rounded-full border border-border bg-card py-1.5 pr-4 pl-1.5 font-medium text-[0.78rem] text-text-secondary shadow-[0_1px_3px_rgba(0,0,0,0.04)] backdrop-blur-[10px]">
					<div className="gradient-brand flex size-6 items-center justify-center rounded-full">
						<svg
							fill="none"
							height="12"
							stroke="white"
							strokeWidth="2.5"
							viewBox="0 0 24 24"
							width="12"
						>
							<title>Arrow</title>
							<path d="M5 12h14M12 5l7 7-7 7" />
						</svg>
					</div>
					Free UK vehicle data — powered by DVLA &amp; DVSA
				</div>

				<h1 className="animate-rise font-display font-extrabold text-[clamp(2.8rem,6vw,5rem)] leading-[1.1] tracking-tight [animation-delay:0.1s]">
					Your Vehicle,
					<br />
					<span className="gradient-text">Understood.</span>
				</h1>

				<p className="mx-auto mt-6 mb-12 max-w-[520px] animate-rise text-lg text-text-secondary leading-relaxed [animation-delay:0.2s]">
					Enter any UK registration plate and instantly access the full picture
					— official DVLA data, complete MOT history, and detailed trim
					specifications.
				</p>

				{/* Reg plate input */}
				<div className="mx-auto flex max-w-[520px] animate-rise items-stretch overflow-hidden rounded-2xl border border-border bg-card shadow-[0_4px_20px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.03)] backdrop-blur-[20px] transition-all duration-300 [animation-delay:0.3s] focus-within:border-brand-600/30 focus-within:shadow-[0_4px_30px_rgba(22,163,74,0.1),0_1px_3px_rgba(0,0,0,0.03)]">
					<div className="flex flex-col items-center justify-center gap-0.5 rounded-l-2xl bg-[#FFD700] px-3 font-bold font-display text-black text-sm">
						<Image alt="GB flag" height={20} src="/GB.svg" width={20} />
						GB
					</div>
					<input
						aria-label="Vehicle registration plate"
						className="flex-1 border-none bg-transparent px-3 py-4.5 font-display font-semibold text-base text-text-primary uppercase tracking-wider outline-none placeholder:font-normal placeholder:text-text-tertiary placeholder:normal-case placeholder:tracking-normal sm:px-4 sm:tracking-widest"
						maxLength={8}
						placeholder="AB12 CDE"
						type="text"
					/>
					<button
						className="gradient-brand shrink-0 cursor-pointer whitespace-nowrap rounded-r-2xl px-4 font-sans font-semibold text-sm text-white transition-opacity duration-300 hover:opacity-90 sm:px-8"
						type="button"
					>
						<p className="hidden md:block">Look Up</p>
						<ArrowUpRightIcon className="size-6 md:hidden" />
					</button>
				</div>
			</section>

			{/* Social proof / trust section */}
			<section className="relative z-5 mx-auto mt-24 max-w-[1200px] animate-rise px-6 [animation-delay:0.4s] lg:px-12">
				<div className="glass-card overflow-hidden rounded-3xl">
					<div className="grid grid-cols-1 lg:grid-cols-2">
						{/* Left — stats & trust */}
						<div className="flex flex-col justify-center px-8 py-12 sm:px-12 lg:py-16">
							<span className="mb-4 inline-block w-fit rounded-full bg-brand-100 px-4 py-1.5 font-bold text-[0.7rem] text-brand-600 uppercase tracking-[0.2em]">
								Trusted Data Sources
							</span>
							<h2 className="mb-4 font-display font-extrabold text-2xl tracking-tight sm:text-3xl">
								Powered by official
								<br />
								<span className="gradient-text">UK government data</span>
							</h2>
							<p className="mb-8 max-w-md text-sm text-text-secondary leading-relaxed">
								Every lookup pulls live data directly from DVLA and DVSA — the
								same systems used by insurers, dealers, and the police. Always
								accurate, always up to date.
							</p>

							{/* Stats row */}
							<div className="grid grid-cols-3 gap-4">
								<div className="rounded-2xl bg-surface px-4 py-5 text-center">
									<div className="font-display font-extrabold text-2xl text-brand-600 sm:text-3xl">
										40M+
									</div>
									<div className="mt-1 font-medium text-text-tertiary text-xs">
										Vehicles
									</div>
								</div>
								<div className="rounded-2xl bg-surface px-4 py-5 text-center">
									<div className="font-display font-extrabold text-2xl text-brand-600 sm:text-3xl">
										&lt;1s
									</div>
									<div className="mt-1 font-medium text-text-tertiary text-xs">
										Response
									</div>
								</div>
								<div className="rounded-2xl bg-surface px-4 py-5 text-center">
									<div className="font-display font-extrabold text-2xl text-brand-600 sm:text-3xl">
										100%
									</div>
									<div className="mt-1 font-medium text-text-tertiary text-xs">
										Free
									</div>
								</div>
							</div>

							{/* Source logos */}
							<div className="mt-8 flex items-center gap-3">
								<span className="font-medium text-text-tertiary text-xs">
									Data from:
								</span>
								{["DVLA", "DVSA", "Gov.uk"].map((name) => (
									<span
										className="rounded-lg bg-surface px-3 py-1.5 font-bold font-display text-text-secondary text-xs"
										key={name}
									>
										{name}
									</span>
								))}
							</div>
						</div>

						{/* Right — placeholder image */}
						<div className="relative hidden min-h-[400px] lg:block">
							<div className="gradient-brand-full absolute inset-0 opacity-10" />
							<div className="flex h-full flex-col items-center justify-center gap-4 p-12">
								<div className="flex size-24 items-center justify-center rounded-2xl border-2 border-brand-600/20 border-dashed bg-brand-100/50">
									<svg
										className="text-brand-600/40"
										fill="none"
										height="32"
										stroke="currentColor"
										strokeWidth="1.5"
										viewBox="0 0 24 24"
										width="32"
									>
										<title>Placeholder image</title>
										<rect height="18" rx="2" ry="2" width="18" x="3" y="3" />
										<circle cx="8.5" cy="8.5" r="1.5" />
										<path d="M21 15l-5-5L5 21" />
									</svg>
								</div>
								<span className="font-medium text-brand-600/40 text-sm">
									Image placeholder
								</span>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Features */}
			<section
				className="relative z-5 mx-auto max-w-[1200px] px-6 pt-32 pb-16 lg:px-12"
				id="features"
			>
				<SectionHeader tag="Features" title="Everything in one lookup" />

				<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
					<FeatureCard
						description="Official government data including make, colour, engine size, fuel type, tax status, and emissions — all verified and current."
						icon={
							<svg
								fill="none"
								height="22"
								stroke="currentColor"
								strokeWidth="1.5"
								viewBox="0 0 24 24"
								width="22"
							>
								<title>DVLA Records</title>
								<path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
							</svg>
						}
						title="DVLA Records"
						variant="primary"
					/>
					<FeatureCard
						description="Complete test records with pass/fail results, mileage readings, advisory notices, and detailed failure reasons."
						icon={
							<svg
								fill="none"
								height="22"
								stroke="currentColor"
								strokeWidth="1.5"
								viewBox="0 0 24 24"
								width="22"
							>
								<title>MOT History</title>
								<path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
							</svg>
						}
						title="MOT History"
						variant="accent"
					/>
					<FeatureCard
						description="Detailed trim data — power, torque, 0-60, top speed, fuel economy, and complete standard and optional equipment lists."
						icon={
							<svg
								fill="none"
								height="22"
								stroke="currentColor"
								strokeWidth="1.5"
								viewBox="0 0 24 24"
								width="22"
							>
								<title>Full Specifications</title>
								<path d="M13 10V3L4 14h7v7l9-11h-7z" />
							</svg>
						}
						title="Full Specifications"
						variant="primary"
					/>
					<FeatureCard
						description="Side-by-side comparison with automatic difference highlighting. Every spec aligned for clear, informed decisions."
						icon={
							<svg
								fill="none"
								height="22"
								stroke="currentColor"
								strokeWidth="1.5"
								viewBox="0 0 24 24"
								width="22"
							>
								<title>Vehicle Comparison</title>
								<path d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
							</svg>
						}
						title="Vehicle Comparison"
						variant="accent"
					/>
					<FeatureCard
						description="Save vehicles to your personal collection. Instant access to full profiles for cars you own or are considering."
						icon={
							<svg
								fill="none"
								height="22"
								stroke="currentColor"
								strokeWidth="1.5"
								viewBox="0 0 24 24"
								width="22"
							>
								<title>Your Garage</title>
								<path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
							</svg>
						}
						title="Your Garage"
						variant="primary"
					/>
					<FeatureCard
						description="Every vehicle has a unique link. Share with anyone — no account needed to view, with rich social media previews."
						icon={
							<svg
								fill="none"
								height="22"
								stroke="currentColor"
								strokeWidth="1.5"
								viewBox="0 0 24 24"
								width="22"
							>
								<title>Share Instantly</title>
								<path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
							</svg>
						}
						title="Share Instantly"
						variant="accent"
					/>
				</div>
			</section>

			{/* How it works */}
			<section
				className="relative z-5 mx-auto max-w-[1200px] px-6 pt-16 pb-32 lg:px-12"
				id="how"
			>
				<SectionHeader tag="How It Works" title="Three simple steps" />

				<div className="grid grid-cols-1 gap-8 md:grid-cols-3">
					<StepCard
						description="Type any UK plate — we auto-format and validate before querying the DVLA."
						number={1}
						title="Enter Registration"
					/>
					<StepCard
						description="Choose your exact spec level from our curated database for complete data."
						number={2}
						title="Select Your Trim"
					/>
					<StepCard
						description="View the full profile, check MOT history, save it, or compare with another vehicle."
						number={3}
						title="Explore Everything"
					/>
				</div>
			</section>

			{/* CTA */}
			<section className="relative z-5 px-6 py-24 lg:px-12">
				<div className="cta-noise gradient-brand-full relative mx-auto max-w-[900px] overflow-hidden rounded-[28px] px-12 py-20 text-center text-white">
					<h2 className="relative font-display font-extrabold text-[clamp(2rem,4vw,3.5rem)] tracking-tight">
						Ready to look up your vehicle?
					</h2>
					<p className="relative mx-auto mt-4 mb-10 max-w-[420px] text-lg leading-relaxed opacity-85">
						Free, instant, and comprehensive. The best way to understand any UK
						vehicle.
					</p>
					<Link
						className="relative inline-block rounded-full bg-white px-10 py-3.5 font-bold font-sans text-brand-600 text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)]"
						href="/"
					>
						Get Started Free
					</Link>
				</div>
			</section>

			{/* Footer */}
			<footer className="relative z-5 mx-auto flex max-w-[1200px] items-center justify-between px-6 pt-8 pb-12 lg:px-12">
				<div className="text-sm text-text-tertiary">
					&copy; 2026 VehicleSpecs
				</div>
				<ul className="flex gap-6">
					<li>
						<Link
							className="text-sm text-text-tertiary transition-colors duration-300 hover:text-brand-600"
							href="/privacy"
						>
							Privacy
						</Link>
					</li>
					<li>
						<Link
							className="text-sm text-text-tertiary transition-colors duration-300 hover:text-brand-600"
							href="/terms"
						>
							Terms
						</Link>
					</li>
					<li>
						<Link
							className="text-sm text-text-tertiary transition-colors duration-300 hover:text-brand-600"
							href="/contact"
						>
							Contact
						</Link>
					</li>
				</ul>
			</footer>
		</div>
	);
}
