import { useTranslations } from "next-intl";

type Finding = { level: string; text: string; where: string };
type Advice = { text: string; where: string };

const LEVEL_COLORS = ["var(--reading-over)", "var(--lp-amber)"];

/* The landing page's signature element: what a manager receives, shown as
   the report itself. A simplified sample, labelled as one. */
export default function SampleReport() {
	const t = useTranslations("report");
	const findings = t.raw("findings") as Finding[];
	const adviceItems = t.raw("adviceItems") as Advice[];

	return (
		<figure>
			<div className="lp-report text-left">
				<div className="flex items-center justify-between gap-4 bg-[var(--lp-wash)] px-5 py-3 sm:px-6">
					<span className="font-mono text-sm font-medium">acme/webshop</span>
					<span className="text-sm text-[var(--text-secondary)]">
						{t("title")}
					</span>
				</div>

				<div className="flex items-center gap-5 px-5 py-5 sm:px-6">
					<span className="lp-grade">B</span>
					<div>
						<p className="text-sm text-[var(--text-secondary)]">{t("grade")}</p>
						<p className="mt-0.5 leading-none">
							<span className="text-4xl font-bold tabular-nums">71</span>
							<span className="ml-1 text-[var(--text-muted)]">/ 100</span>
						</p>
						<p className="mt-2 text-sm font-medium text-[var(--lp-amber)]">
							{t("delta")}
						</p>
					</div>
				</div>

				<div className="px-5 py-5 sm:px-6">
					<div className="mb-3 flex items-baseline justify-between gap-4">
						<h3 className="font-bold">{t("security")}</h3>
						<span className="text-sm font-bold text-[var(--reading-over)]">
							{t("securityCount")}
						</span>
					</div>
					<ul className="space-y-3">
						{findings.map((finding, i) => (
							<li key={finding.where} className="flex items-start gap-3">
								<span
									className="lp-level"
									style={{ background: LEVEL_COLORS[i] }}
								>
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

				<div className="px-5 py-5 sm:px-6">
					<h3 className="mb-3 font-bold">{t("advice")}</h3>
					<ol className="space-y-3">
						{adviceItems.map((item, i) => (
							<li key={item.where} className="flex items-start gap-3">
								<span className="w-5 shrink-0 text-center font-bold text-[var(--brand-blue)]">
									{i + 1}
								</span>
								<span className="min-w-0 text-sm leading-relaxed">
									{item.text}
									<span className="lp-where block">{item.where}</span>
								</span>
							</li>
						))}
					</ol>
					<p className="mt-4 border-t border-dashed border-[var(--lp-rule)] pt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
						<span className="mr-2 font-bold text-[var(--reading-ok)]">
							{t("dismissedLabel")}
						</span>
						{t("dismissed")}
					</p>
				</div>
			</div>
			<figcaption className="mt-3 text-center text-xs text-[var(--text-muted)]">
				{t("caption")}
			</figcaption>
		</figure>
	);
}
