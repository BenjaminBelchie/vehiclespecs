import type { ReactNode } from "react";

interface FeatureCardProps {
	icon: ReactNode;
	title: string;
	description: string;
	variant?: "primary" | "accent";
}

export function FeatureCard({
	icon,
	title,
	description,
	variant = "primary",
}: Readonly<FeatureCardProps>) {
	return (
		<div className="glass-card rounded-[20px] px-8 py-10 transition-all duration-400 hover:-translate-y-1.5 hover:shadow-[0_12px_40px_rgba(0,0,0,0.06)]">
			<div
				className={`mb-6 flex size-12 items-center justify-center rounded-[14px] text-xl ${
					variant === "primary"
						? "bg-brand-100 text-brand-600"
						: "bg-accent-600/10 text-accent-600"
				}`}
			>
				{icon}
			</div>
			<h3 className="mb-1.5 font-bold font-display text-lg tracking-tight">
				{title}
			</h3>
			<p className="text-sm text-text-secondary leading-relaxed">
				{description}
			</p>
		</div>
	);
}
