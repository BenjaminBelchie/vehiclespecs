interface SectionHeaderProps {
	tag: string;
	title: string;
}

export function SectionHeader({ tag, title }: Readonly<SectionHeaderProps>) {
	return (
		<div className="mb-16 text-center">
			<span className="mb-4 inline-block rounded-full bg-brand-100 px-4 py-1.5 font-bold text-[0.7rem] text-brand-600 uppercase tracking-[0.2em]">
				{tag}
			</span>
			<h2 className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] tracking-tight">
				{title}
			</h2>
		</div>
	);
}
