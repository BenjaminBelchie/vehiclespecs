"use client";

import { SignInButton } from "@clerk/nextjs";
import { useState } from "react";
import { Save } from "lucide-react";

export function SaveButton({
  isSaved,
  loading,
  onToggle,
}: Readonly<{
  isSaved: boolean;
  loading: boolean;
  onToggle: () => void;
}>) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 font-semibold text-sm shadow-sm transition-all duration-200 ease-in disabled:cursor-not-allowed disabled:opacity-60 ${
        isSaved
          ? "border border-brand-200 bg-brand-100 text-brand-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          : "border border-border bg-card text-text-secondary hover:border-brand-200 hover:text-brand-600"
      }`}
      disabled={loading}
      onClick={onToggle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      type="button"
    >
      {loading ? (
        <span className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <Save size={18} />
      )}
      {isSaved
        ? hovered
          ? "Remove from Garage"
          : "Saved to Garage"
        : "Save to Garage"}
    </button>
  );
}

export function SignInToSaveButton() {
  return (
    <SignInButton mode="modal">
      <button
        className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2 font-semibold text-sm text-text-secondary shadow-sm transition-colors hover:border-brand-200 hover:text-brand-600"
        type="button"
      >
        <Save size={18} />
        Sign in to Save
      </button>
    </SignInButton>
  );
}
