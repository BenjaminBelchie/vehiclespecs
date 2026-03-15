import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FeatureCard } from "~/app/_components/feature-card";
import { GarageNavLink } from "~/app/_components/garage-nav-link";
import { RegSearchForm } from "~/app/_components/reg-search-form";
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
            <GarageNavLink />
            <UserButton />
          </Show>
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
          Enter any UK registration plate and instantly access official DVLA
          data, complete MOT history, and detailed trim specifications.
        </p>

        {/* Reg plate input */}
        <div className="animate-rise [animation-delay:0.3s]">
          <RegSearchForm />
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
                Every lookup pulls live data directly from DVLA and DVSA, the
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
                    100%
                  </div>
                  <div className="mt-1 font-medium text-text-tertiary text-xs">
                    Free
                  </div>
                </div>
                <div className="rounded-2xl bg-surface px-4 py-5 text-center">
                  <div className="font-display font-extrabold text-2xl text-brand-600 sm:text-3xl">
                    0
                  </div>
                  <div className="mt-1 font-medium text-text-tertiary text-xs">
                    Ads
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
            <div className="relative hidden min-h-[400px] lg:flex lg:items-center">
              <Image alt="Data" height={450} src="/homepage.png" width={500} />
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

      {/* CTA — full width */}
      <section className="cta-noise relative z-5 mt-16 overflow-hidden bg-text-primary py-28 sm:py-36">
        {/* Decorative grid lines */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />

        {/* Glow accent */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="size-[600px] rounded-full bg-brand-600/20 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-[900px] px-6 text-center lg:px-12">
          {/* Eyebrow */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 font-medium text-sm text-white/60 backdrop-blur-sm">
            <span className="inline-block size-2 animate-pulse rounded-full bg-brand-500" />
            Free forever — no credit card needed
          </div>

          <h2 className="mx-auto max-w-[700px] font-display font-extrabold text-[clamp(2.2rem,5vw,4rem)] text-white leading-[1.1] tracking-tight">
            Stop Googling your car.
            <br />
            <span className="gradient-text">Start knowing it.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-[500px] text-base text-white/50 leading-relaxed sm:text-lg">
            40 million UK vehicles. Full DVLA records, MOT history, and detailed
            specs — all from a single registration plate.
          </p>

          {/* Inline CTA input */}
          <div className="mt-10">
            <RegSearchForm variant="dark" />
          </div>

          {/* Trust line */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-white/30 text-xs">
            <span className="flex items-center gap-1.5">
              <svg
                className="text-brand-500"
                fill="none"
                height="14"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                width="14"
              >
                <title>Check</title>
                <path d="M20 6L9 17l-5-5" />
              </svg>
              No signup required
            </span>
            <span className="flex items-center gap-1.5">
              <svg
                className="text-brand-500"
                fill="none"
                height="14"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                width="14"
              >
                <title>Check</title>
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Instant results
            </span>
            <span className="flex items-center gap-1.5">
              <svg
                className="text-brand-500"
                fill="none"
                height="14"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                width="14"
              >
                <title>Check</title>
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Official DVLA data
            </span>
          </div>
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
