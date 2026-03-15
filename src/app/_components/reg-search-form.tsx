"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface RegSearchFormProps {
	variant?: "default" | "dark";
}

export function RegSearchForm({
	variant = "default",
}: Readonly<RegSearchFormProps>) {
	const router = useRouter();
	const [reg, setReg] = useState("");

	function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		const normalised = reg.replaceAll(/\s/g, "").toUpperCase();
		if (normalised.length > 0) {
			router.push(`/vehicle?reg=${encodeURIComponent(normalised)}`);
		}
	}

	if (variant === "dark") {
		return (
			<form
				className="mx-auto flex max-w-[480px] items-stretch overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[0_0_60px_rgba(22,163,74,0.15)] backdrop-blur-md"
				onSubmit={handleSubmit}
			>
				<input
					aria-label="Vehicle registration plate"
					className="min-w-0 flex-1 border-none bg-transparent px-5 py-4 font-display font-semibold text-base text-white uppercase tracking-wider outline-none placeholder:font-normal placeholder:text-white/30 placeholder:normal-case placeholder:tracking-normal"
					maxLength={8}
					onChange={(e) => setReg(e.target.value)}
					placeholder="Enter reg plate..."
					type="text"
					value={reg}
				/>
				<button
					className="shrink-0 cursor-pointer whitespace-nowrap bg-white px-6 font-bold font-sans text-brand-600 text-sm transition-all duration-300 hover:bg-brand-100 sm:px-8"
					type="submit"
				>
					Look Up Now
				</button>
			</form>
		);
	}

	return (
		<form
			className="mx-auto flex max-w-[520px] items-stretch overflow-hidden rounded-2xl border-2 border-border bg-card shadow-[0_4px_20px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.03)] backdrop-blur-[20px] transition-all duration-300 focus-within:border-brand-600/30 focus-within:shadow-[0_4px_30px_rgba(22,163,74,0.1),0_1px_3px_rgba(0,0,0,0.03)]"
			onSubmit={handleSubmit}
		>
			<div className="flex flex-col items-center justify-center gap-0.5 rounded-l-2xl bg-[#FFD700] px-3 font-bold font-display text-black text-sm">
				<Image alt="GB flag" height={20} src="/GB.svg" width={20} />
				GB
			</div>
			<input
				aria-label="Vehicle registration plate"
				className="flex-1 border-none bg-transparent px-3 py-4.5 font-display font-semibold text-base text-text-primary uppercase tracking-wider outline-none placeholder:font-normal placeholder:text-text-tertiary placeholder:normal-case placeholder:tracking-normal sm:px-4 sm:tracking-widest"
				maxLength={8}
				onChange={(e) => setReg(e.target.value)}
				placeholder="AB12 CDE"
				type="text"
				value={reg}
			/>
			<button
				className="gradient-brand shrink-0 cursor-pointer whitespace-nowrap rounded-r-2xl px-4 font-sans font-semibold text-sm text-white transition-opacity duration-300 hover:opacity-90 sm:px-8"
				type="submit"
			>
				<span className="hidden md:inline">Look Up</span>
				<svg
					className="size-6 md:hidden"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					viewBox="0 0 24 24"
				>
					<title>Search</title>
					<path d="M7 17L17 7M17 7H7M17 7V17" />
				</svg>
			</button>
		</form>
	);
}
