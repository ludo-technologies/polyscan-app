import type { CSSProperties, ReactNode } from "react";
import { TONE_COLOR, type Tone } from "@/lib/dashboard/grades";

/* Shared pieces of the dashboard pages. */

export function Label({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<p className={`text-xs font-medium text-[var(--text-muted)] ${className}`}>
			{children}
		</p>
	);
}

/* Card; `tone` adds the colored top edge a reading wears. */
export function Panel({
	children,
	className = "",
	tone,
}: {
	children: ReactNode;
	className?: string;
	tone?: Tone;
}) {
	const style: CSSProperties | undefined = tone
		? { borderTopWidth: 3, borderTopColor: TONE_COLOR[tone] }
		: undefined;
	return (
		<div className={`card ${className}`} style={style}>
			{children}
		</div>
	);
}

export function Chip({
	children,
	tone = "neutral",
}: {
	children: ReactNode;
	tone?: Tone;
}) {
	return (
		<span
			className="inline-flex rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold"
			style={{ color: TONE_COLOR[tone] }}
		>
			{children}
		</span>
	);
}

export function PanelTitle({ children }: { children: ReactNode }) {
	return (
		<h3 className="text-base font-bold text-[var(--text-primary)]">
			{children}
		</h3>
	);
}

export const textLinkClass =
	"text-sm font-medium text-[var(--text-secondary)] underline-offset-4 transition-colors hover:text-[var(--brand-blue)] hover:underline";

export const primaryButtonClass =
	"inline-flex min-h-10 items-center justify-center rounded-lg bg-[var(--brand-blue)] px-4 text-sm font-bold text-white transition-colors hover:bg-[var(--brand-blue-hover)]";

export const secondaryButtonClass =
	"inline-flex min-h-10 items-center rounded-lg border border-[var(--border-light)] bg-[var(--bg-card)] px-4 text-sm font-bold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]";
