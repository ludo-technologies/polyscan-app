import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ConfigYaml from "@/components/pyscn-bot/ConfigYaml";
import { Link } from "@/i18n/navigation";
import { LINKS } from "@/lib/links";
import { localizedAlternates } from "@/lib/localized-metadata";

type Item = { title: string; body: string };
type CoverageRow = { language: string; quality: string; security: string };

const proseClass = "max-w-[44em] leading-[1.9] text-[var(--text-secondary)]";
const cellClass = "px-4 py-4 align-top leading-relaxed";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale });
	const { canonical, languages } = localizedAlternates(
		locale,
		"/pyscn-bot/how-it-works",
	);
	return {
		title: `${t("how.title")} - Polyscan`,
		description: t("how.subtitle"),
		alternates: { canonical, languages },
	};
}

export default async function HowItWorksPage() {
	const t = await getTranslations();
	const steps = t.raw("how.flow.steps") as Item[];
	const rows = t.raw("how.coverage.rows") as CoverageRow[];
	const trustItems = (t.raw("trust.items") as Item[]).slice(0, 3);

	return (
		<main className="lp">
			<section className="lp-hero">
				<div className="lp-wrap pt-14 pb-12 sm:pt-20 sm:pb-16">
					<h1 className="lp-h1">{t("how.title")}</h1>
					<p className="lp-lede">{t("how.subtitle")}</p>
				</div>
			</section>

			<div className="lp-wrap space-y-20 pb-24 sm:space-y-28">
				<section aria-labelledby="flow-title">
					<h2 id="flow-title" className="lp-h2">
						{t("how.flow.title")}
					</h2>
					<ol className="mt-10 border-t border-[var(--lp-ink)]">
						{steps.map((step, i) => (
							<li
								key={step.title}
								className="grid gap-x-8 gap-y-2 border-b border-[var(--lp-rule)] py-7 md:grid-cols-[4rem_16rem_1fr] md:items-baseline"
							>
								<span className="text-4xl font-black leading-none text-[var(--brand-blue)]">
									{i + 1}
								</span>
								<h3 className="text-lg font-bold leading-snug">{step.title}</h3>
								<p className="leading-[1.85] text-[var(--text-secondary)]">
									{step.body}
								</p>
							</li>
						))}
					</ol>
				</section>

				<section aria-labelledby="why-title">
					<h2 id="why-title" className="lp-h2">
						{t("how.why.title")}
					</h2>
					<div className="mt-8 space-y-5">
						<p className={proseClass}>{t("how.why.p1")}</p>
						<p className={proseClass}>{t("how.why.p2")}</p>
						<p className="max-w-[44em] border-l-2 border-[var(--lp-ink)] pl-5 leading-[1.85]">
							{t("how.why.note")}
						</p>
					</div>
				</section>

				<section aria-labelledby="coverage-title">
					<h2 id="coverage-title" className="lp-h2">
						{t("how.coverage.title")}
					</h2>
					<div className="mt-10 overflow-x-auto">
						<table className="w-full min-w-[40rem] border-t border-[var(--lp-ink)] text-left">
							<thead>
								<tr className="border-b border-[var(--lp-rule)] text-sm text-[var(--text-muted)]">
									<th scope="col" className="px-4 py-3 pl-0 font-medium">
										{t("how.coverage.language")}
									</th>
									<th scope="col" className="px-4 py-3 font-medium">
										{t("how.coverage.quality")}
									</th>
									<th scope="col" className="px-4 py-3 font-medium">
										{t("how.coverage.security")}
									</th>
								</tr>
							</thead>
							<tbody>
								{rows.map((row) => (
									<tr
										key={row.language}
										className="border-b border-[var(--lp-rule)]"
									>
										<th
											scope="row"
											className={`${cellClass} pl-0 font-bold whitespace-nowrap`}
										>
											{row.language}
										</th>
										<td className={`${cellClass} text-[var(--text-secondary)]`}>
											{row.quality}
										</td>
										<td className={`${cellClass} text-[var(--text-secondary)]`}>
											{row.security}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<p className="mt-5 text-sm text-[var(--text-secondary)]">
						{t("how.coverage.note")}
					</p>
				</section>

				<section aria-labelledby="pr-title">
					<h2 id="pr-title" className="lp-h2">
						{t("how.pr.title")}
					</h2>
					<p className={`${proseClass} mt-8`}>{t("how.pr.body")}</p>
				</section>

				<section
					aria-labelledby="config-title"
					className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16"
				>
					<div>
						<h2 id="config-title" className="lp-h2">
							{t("how.config.title")}
						</h2>
						<p className={`${proseClass} mt-8`}>{t("how.config.body")}</p>
						<p className="mt-6">
							<a
								href={LINKS.docs}
								target="_blank"
								rel="noopener noreferrer"
								className="lp-link"
							>
								{t("engineers.docs")}
							</a>
						</p>
					</div>
					<ConfigYaml className="rounded-2xl" />
				</section>

				<section aria-labelledby="trust-title">
					<h2 id="trust-title" className="lp-h2">
						{t("trust.title")}
					</h2>
					<div className="mt-10 grid gap-10 md:grid-cols-3">
						{trustItems.map((item) => (
							<div
								key={item.title}
								className="border-t border-[var(--lp-ink)] pt-5"
							>
								<h3 className="text-lg font-bold leading-snug">{item.title}</h3>
								<p className="mt-2 leading-[1.85] text-[var(--text-secondary)]">
									{item.body}
								</p>
							</div>
						))}
					</div>
					<p className="mt-10">
						<Link href="/pyscn-bot/privacy" className="lp-link">
							{t("trust.link")}
						</Link>
					</p>
				</section>
			</div>

			<section className="bg-[var(--brand-blue)] py-16 text-white sm:py-20">
				<div className="lp-wrap flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
					<div>
						<h2 className="lp-h2">{t("cta.title")}</h2>
						<p className="mt-4 max-w-[40em] leading-[1.85] text-white/85">
							{t("cta.description")}
						</p>
					</div>
					<a
						href={LINKS.appInstall}
						className="lp-button shrink-0 !bg-white !text-[var(--brand-blue)] hover:!bg-[var(--lp-wash)]"
					>
						{t("cta.button")}
					</a>
				</div>
			</section>
		</main>
	);
}
