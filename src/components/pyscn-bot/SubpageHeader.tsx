import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

/* Shared header for the contact and legal pages: back link, title, optional
   lede. */
export default function SubpageHeader({
	backLabel,
	title,
	lede,
}: {
	backLabel: string;
	title: string;
	lede?: ReactNode;
}) {
	return (
		<header className="mb-10">
			<Link
				href="/"
				className="mb-6 inline-flex text-sm font-medium text-[var(--text-secondary)] underline-offset-4 hover:text-[var(--brand-blue)] hover:underline"
			>
				{backLabel}
			</Link>
			<h1 className="page-title">{title}</h1>
			{lede && (
				<p className="mt-4 max-w-2xl leading-[1.85] text-[var(--text-secondary)]">
					{lede}
				</p>
			)}
		</header>
	);
}
