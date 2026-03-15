"use client";

import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { api } from "~/trpc/react";

export function VehicleNav() {
  const garageCountQuery = api.garage.count.useQuery();
  const count = garageCountQuery.data?.count ?? 0;

  return (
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
          <Link
            className="relative font-medium text-sm text-text-secondary transition-colors duration-300 hover:text-brand-600"
            href="/garage"
          >
            My Garage
            {count > 0 && (
              <span className="absolute -top-1.5 -right-2.5 flex size-4 items-center justify-center rounded-full bg-brand-600 font-bold text-[10px] text-white">
                {count}
              </span>
            )}
          </Link>
          <UserButton />
        </Show>
      </div>
    </nav>
  );
}
