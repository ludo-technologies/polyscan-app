import { useTranslations } from "next-intl";

type Finding = { level: string; text: string; where: string };
type Advice = { text: string; where: string };

/* Sample figures. The security score follows the backend's rule: 100 minus
   15 for the critical finding and 8 for the high one. */
const SCORE = 71;
const TREND = [78, 77, 79, 76, 75, 74, 74, SCORE];
const BAR_SCORES = [77, 58, 74, 88];
const LEVEL_STYLES = [
	{ background: "#fde8e4", color: "#b3261e" },
	{ background: "#fdefd8", color: "#92400e" },
];

const RING = 2 * Math.PI * 42;

function tone(score: number) {
	if (score >= 80) return "var(--reading-ok)";
	if (score >= 60) return "var(--brand-blue)";
	return "var(--lp-amber)";
}

/* The landing page's signature element: what a manager receives, shown as
   the report itself. A simplified sample, labelled as one. */
export default function SampleReport() {
	const t = useTranslations("report");
	const findings = t.raw("findings") as Finding[];
	const adviceItems = t.raw("adviceItems") as Advice[];
	const bars = t.raw("bars") as string[];
	const trendPoints = TREND.map(
		(score, i) => `${(i * 140) / (TREND.length - 1)},${(82 - score) * 3}`,
	).join(" ");

	return (
		<figure>
			<div className="lp-report text-left">
				<div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-7">
					<span className="font-mono text-sm font-medium">acme/webshop</span>
					<span className="text-sm text-[var(--text-muted)]">{t("title")}</span>
				</div>

				<div className="grid gap-6 px-5 py-6 sm:grid-cols-[auto_1fr] sm:gap-8 sm:px-7">
					<div className="flex items-center gap-5">
						<div className="relative grid size-28 shrink-0 place-items-center">
							<svg
								viewBox="0 0 100 100"
								className="absolute inset-0 -rotate-90"
								aria-hidden="true"
							>
								<circle
									cx="50"
									cy="50"
									r="42"
									fill="none"
									stroke="var(--lp-wash)"
									strokeWidth="9"
								/>
								<circle
									cx="50"
									cy="50"
									r="42"
									fill="none"
									stroke="var(--brand-blue)"
									strokeWidth="9"
									strokeLinecap="round"
									strokeDasharray={RING}
									strokeDashoffset={RING * (1 - SCORE / 100)}
								/>
							</svg>
							<span className="text-center leading-none">
								<span className="block text-4xl font-bold tabular-nums">
									{SCORE}
								</span>
								<span className="mt-1 block text-xs text-[var(--text-muted)]">
									/ 100
								</span>
							</span>
						</div>
						<div>
							<p className="text-sm text-[var(--text-muted)]">{t("grade")}</p>
							<p className="text-5xl font-bold leading-tight">B</p>
						</div>
					</div>
					<div className="min-w-0 sm:border-l sm:border-[var(--lp-rule)] sm:pl-8">
						<p className="text-sm text-[var(--text-muted)]">{t("trend")}</p>
						<svg
							viewBox="-4 0 148 36"
							className="mt-2 h-12 w-full max-w-56"
							aria-hidden="true"
						>
							<polyline
								points={trendPoints}
								fill="none"
								stroke="var(--lp-ink)"
								strokeWidth="2"
								strokeLinejoin="round"
								strokeLinecap="round"
							/>
							<circle
								cx="140"
								cy={(82 - SCORE) * 3}
								r="3.5"
								fill="var(--lp-amber)"
							/>
						</svg>
						<p className="mt-2 text-sm font-medium text-[var(--lp-amber)]">
							{t("delta")}
						</p>
					</div>
				</div>

				<dl className="grid gap-x-8 gap-y-3 px-5 py-5 sm:grid-cols-2 sm:px-7">
					{bars.map((label, i) => (
						<div key={label}>
							<div className="flex items-baseline justify-between gap-3 text-sm">
								<dt>{label}</dt>
								<dd className="font-bold tabular-nums">{BAR_SCORES[i]}</dd>
							</div>
							<div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--lp-wash)]">
								<div
									className="h-full rounded-full"
									style={{
										width: `${BAR_SCORES[i]}%`,
										background: tone(BAR_SCORES[i]),
									}}
								/>
							</div>
						</div>
					))}
				</dl>

				<div className="px-5 py-5 sm:px-7">
					<div className="mb-3 flex items-baseline justify-between gap-4">
						<h3 className="font-bold">{t("security")}</h3>
						<span className="text-sm font-bold text-[#b3261e]">
							{t("securityCount")}
						</span>
					</div>
					<ul className="space-y-3">
						{findings.map((finding, i) => (
							<li key={finding.where} className="flex items-start gap-3">
								<span className="lp-level" style={LEVEL_STYLES[i]}>
									{finding.level}
								</span>
								<span className="min-w-0 text-sm leading-relaxed">
									{finding.text}
									<span className="lp-where block">{finding.where}</span>
								</span>
							</li>
						))}
					</ul>
				</div>

				<div className="px-5 py-5 sm:px-7">
					<h3 className="mb-3 font-bold">{t("advice")}</h3>
					<ol className="space-y-3">
						{adviceItems.map((item, i) => (
							<li key={item.where} className="flex items-start gap-3">
								<span className="grid size-6 shrink-0 place-items-center rounded-full bg-[var(--lp-ink)] text-xs font-bold text-white">
									{i + 1}
								</span>
								<span className="min-w-0 text-sm leading-relaxed">
									{item.text}
									<span className="lp-where block">{item.where}</span>
								</span>
							</li>
						))}
					</ol>
					<p className="mt-4 rounded-lg bg-[var(--lp-wash)] px-4 py-3 text-sm leading-relaxed text-[var(--lp-body)]">
						<span className="mr-2 font-bold text-[var(--reading-ok)]">
							{t("dismissedLabel")}
						</span>
						{t("dismissed")}
					</p>
				</div>
			</div>
			<figcaption className="mt-4 text-center text-xs text-[var(--lp-on-ink)]">
				{t("caption")}
			</figcaption>
		</figure>
	);
}
