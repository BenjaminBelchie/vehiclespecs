"use client";

import Link from "next/link";

export function GarageNavLink() {
  return (
    <Link
      className="relative font-medium text-sm text-text-secondary transition-colors duration-300 hover:text-brand-600"
      href="/garage"
    >
      My Garage
    </Link>
  );
}
