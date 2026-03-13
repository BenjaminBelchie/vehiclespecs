interface StepCardProps {
	number: number;
	title: string;
	description: string;
}

export function StepCard({
	number,
	title,
	description,
}: Readonly<StepCardProps>) {
	return (
		<div className="p-8 text-center">
			<div className="gradient-brand mx-auto mb-6 flex size-16 items-center justify-center rounded-full font-display font-extrabold text-white text-xl shadow-[0_4px_20px_rgba(22,163,74,0.25)]">
				{number}
			</div>
			<h3 className="mb-2 font-bold font-display text-lg">{title}</h3>
			<p className="text-sm text-text-secondary leading-relaxed">
				{description}
			</p>
		</div>
	);
}
