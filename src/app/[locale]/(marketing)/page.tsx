import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import SampleReport from "@/components/pyscn-bot/SampleReport";
import { Link } from "@/i18n/navigation";
import { LINKS } from "@/lib/links";
import { localizedAlternates } from "@/lib/localized-metadata";
import { isPyscnBotLoggedIn } from "@/lib/pyscn-bot-session";
import { SITE_KEYWORDS } from "@/lib/seo";

type FaqItem = { q: string; a: string };
type Item = { title: string; body: string };
type SecurityItem = Item & { scope: string };
type QualityItem = Item & { term: string };

/* Example split behind the "142 findings, 6 recommendations" figure: which
   of the 142 cells the agent kept. */
const SIEVE_CELLS = 142;
const SIEVE_KEPT = new Set([9, 31, 58, 77, 102, 126]);

/* Line icons for the three security checks, in the order of the copy: a
   key, a package, a code bracket with a warning stroke. */
const SECURITY_ICONS = [
	"M14.5 9.5a4 4 0 1 0-3.6 3.98L9 15.5H7v2H5v2H2.5v-2.6l5.6-5.6A4 4 0 0 0 14.5 9.5Zm2-2h.01",
	"M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3Zm0 9L3.5 7.5M12 12l8.5-4.5M12 12v9",
	"m8 8-4 4 4 4m8-8 4 4-4 4M13.5 5l-3 14",
];

const itemTitleClass = "text-lg font-bold leading-snug";
const itemBodyClass = "lp-body mt-2";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "meta" });
	const { canonical, languages } = localizedAlternates(locale, "/");
	return {
		title: t("title"),
		description: t("description"),
		keywords: [...SITE_KEYWORDS],
		openGraph: {
			title: t("title"),
			description: t("ogDescription"),
			type: "website",
		},
		alternates: { canonical, languages },
	};
}

export default async function Home() {
	const t = await getTranslations();
	const isLoggedIn = await isPyscnBotLoggedIn();
	const heroTitle = t.raw("hero.title") as string[];
	const outcomes = t.raw("outcomes.items") as Item[];
	const securityItems = t.raw("security.items") as SecurityItem[];
	const qualityItems = t.raw("quality.items") as QualityItem[];
	const steps = t.raw("steps.items") as Item[];
	const trustItems = t.raw("trust.items") as Item[];
	const faqs = t.raw("faq.items") as FaqItem[];
	const enterpriseFeatures = t.raw("pricing.enterprise.features") as string[];

	const faqJsonLd = JSON.stringify({
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: faqs.map(({ q, a }) => ({
			"@type": "Question",
			name: q,
			acceptedAnswer: { "@type": "Answer", text: a },
		})),
	});

	const softwareJsonLd = JSON.stringify({
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		name: "Polyscan",
		applicationCategory: "DeveloperApplication",
		operatingSystem: "Web",
		description: t("meta.softwareDescription"),
		offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
	});

	/* Unauthenticated CTAs must stay plain <a>: a locale prefix would break
	   the /pyscn-bot/api rewrite. The free plan needs no session, so it goes
	   straight to the App install instead of through sign-in. */
	function Cta({
		label,
		plan,
		className,
	}: {
		label: string;
		plan: "free" | "pro";
		className: string;
	}) {
		return isLoggedIn ? (
			<Link href="/pyscn-bot/account" className={className}>
				{t("nav.mypage")}
			</Link>
		) : (
			<a
				href={
					plan === "free"
						? LINKS.appInstall
						: `/pyscn-bot/api/auth?plan=${plan}`
				}
				className={className}
			>
				{label}
			</a>
		);
	}

	return (
		<main className="lp">
			<script
				type="application/ld+json"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: structured data
				dangerouslySetInnerHTML={{ __html: softwareJsonLd }}
			/>
			<script
				type="application/ld+json"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: structured data
				dangerouslySetInnerHTML={{ __html: faqJsonLd }}
			/>

			<section className="lp-ink">
				<div className="lp-wrap grid items-center gap-14 pt-14 pb-20 sm:pt-20 sm:pb-24 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
					<div className="min-w-0">
						<h1 className="lp-h1">
							{heroTitle.map((phrase) => (
								<span key={phrase} className="inline-block">
									{phrase}
								</span>
							))}
						</h1>
						<p className="lp-lede">{t("hero.description")}</p>
						<div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
							<Cta label={t("trial.hero")} plan="free" className="lp-button" />
							<Link href="/pyscn-bot/how-it-works" className="lp-link">
								{t("hero.secondary")}
							</Link>
						</div>
						<p className="mt-5 text-sm text-[var(--lp-on-ink)]">
							{t("hero.freeNote")}
						</p>
					</div>
					<div className="mx-auto w-full max-w-xl min-w-0">
						<SampleReport />
					</div>
				</div>
			</section>

			{/* The demo video exists only in the languages that have its copy. */}
			{t.has("demo.title") && (
				<section
					aria-labelledby="demo-title"
					className="lp-section border-b border-[var(--lp-rule)]"
				>
					<div className="lp-wrap">
						<h2 id="demo-title" className="lp-h2">
							{t("demo.title")}
						</h2>
						<p className="lp-lede">{t("demo.lede")}</p>
						{/* biome-ignore lint/a11y/useMediaCaption: silent video, the captions are part of the picture */}
						<video
							className="mt-10 aspect-video w-full rounded-2xl border border-[var(--lp-rule)] bg-[var(--lp-ink)]"
							controls
							playsInline
							preload="none"
							poster={t("demo.poster")}
							src={t("demo.src")}
						/>
					</div>
				</section>
			)}

			<section aria-labelledby="outcomes-title" className="lp-section">
				<div className="lp-wrap">
					<h2 id="outcomes-title" className="lp-h2">
						{t("outcomes.title")}
					</h2>
					<div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
						{outcomes.map((item, i) => (
							<div key={item.title}>
								<div className="lp-vignette" aria-hidden="true">
									{i === 0 && (
										<div className="flex gap-2">
											{["A", "B", "C", "D", "F"].map((grade) => (
												<span
													key={grade}
													className={`grid size-11 place-items-center rounded-lg text-lg font-bold ${
														grade === "B"
															? "bg-[var(--brand-blue)] text-white shadow-[0_8px_16px_-8px_#0f62fe]"
															: "bg-white text-[var(--text-dimmed)]"
													}`}
												>
													{grade}
												</span>
											))}
										</div>
									)}
									{i === 1 && (
										<div className="flex items-center gap-5">
											<span className="text-3xl font-bold tabular-nums">
												<span className="text-[var(--text-dimmed)]">74</span>
												<span className="mx-2 text-xl text-[var(--text-dimmed)]">
													▸
												</span>
												71
											</span>
											<span className="space-y-1.5 text-sm font-bold">
												<span className="block rounded-md bg-white px-2.5 py-1 text-[var(--reading-ok)]">
													{t("outcomes.resolved")}
												</span>
												<span className="block rounded-md bg-white px-2.5 py-1 text-[var(--lp-amber)]">
													{t("outcomes.added")}
												</span>
											</span>
										</div>
									)}
									{i === 2 && (
										<div className="w-48 space-y-2">
											{[100, 78, 56].map((width, rank) => (
												<div key={width} className="flex items-center gap-2.5">
													<span className="grid size-6 shrink-0 place-items-center rounded-full bg-[var(--lp-ink)] text-xs font-bold text-white">
														{rank + 1}
													</span>
													<span
														className="h-3 rounded-full bg-white"
														style={{ width: `${width}%` }}
													/>
												</div>
											))}
										</div>
									)}
								</div>
								<h3 className={`${itemTitleClass} mt-6`}>{item.title}</h3>
								<p className={itemBodyClass}>{item.body}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section
				id="security"
				aria-labelledby="security-title"
				className="lp-section scroll-mt-16 bg-[var(--lp-wash)]"
			>
				<div className="lp-wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
					<div>
						<h2 id="security-title" className="lp-h2">
							{t("security.title")}
						</h2>
						<p className="lp-lede">{t("security.lede")}</p>
					</div>
					<div>
						<ul className="space-y-4">
							{securityItems.map((item, i) => (
								<li key={item.title} className="card flex gap-5 p-6 sm:p-7">
									<span className="lp-icon" aria-hidden="true">
										<svg
											aria-hidden="true"
											width="24"
											height="24"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth="1.6"
											strokeLinecap="round"
											strokeLinejoin="round"
										>
											<path d={SECURITY_ICONS[i]} />
										</svg>
									</span>
									<div className="min-w-0">
										<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
											<h3 className={itemTitleClass}>{item.title}</h3>
											<span className="lp-scope">{item.scope}</span>
										</div>
										<p className={itemBodyClass}>{item.body}</p>
									</div>
								</li>
							))}
						</ul>
						<p className="mt-5 text-sm leading-relaxed text-[var(--text-muted)]">
							{t("security.note")}
						</p>
					</div>
				</div>
			</section>

			<section
				id="quality"
				aria-labelledby="quality-title"
				className="lp-section scroll-mt-16"
			>
				<div className="lp-wrap">
					<h2 id="quality-title" className="lp-h2">
						{t("quality.title")}
					</h2>
					<p className="lp-lede">{t("quality.lede")}</p>

					<div className="mt-12 border-t border-[var(--lp-ink)]">
						<p className="hidden justify-end border-b border-[var(--lp-rule)] py-2 text-xs text-[var(--text-muted)] md:flex">
							{t("quality.termLabel")}
						</p>
						<ul className="divide-y divide-[var(--lp-rule)] border-b border-[var(--lp-rule)]">
							{qualityItems.map((item) => (
								<li
									key={item.title}
									className="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[15rem_1fr_10rem] md:items-baseline"
								>
									<h3 className={itemTitleClass}>{item.title}</h3>
									<p className="leading-[1.85] text-[var(--lp-body)]">
										{item.body}
									</p>
									<p className="text-sm text-[var(--text-muted)] md:text-right">
										<span className="md:hidden">
											{t("quality.termLabel")}:{" "}
										</span>
										{item.term}
									</p>
								</li>
							))}
						</ul>
					</div>

					<p className="mt-5 text-sm text-[var(--text-muted)]">
						{t("quality.coverageNote")}{" "}
						<Link href="/pyscn-bot/how-it-works" className="lp-link">
							{t("quality.coverageLink")}
						</Link>
					</p>

					<div className="mt-14 grid items-center gap-10 rounded-2xl bg-[var(--lp-wash)] p-7 sm:p-10 lg:grid-cols-2 lg:gap-16">
						<div>
							<h3 className="text-2xl font-bold leading-snug">
								{t("quality.filter.title")}
							</h3>
							<p className={itemBodyClass}>{t("quality.filter.body")}</p>
						</div>
						<figure>
							<div className="lp-sieve" aria-hidden="true">
								{Array.from({ length: SIEVE_CELLS }, (_, cell) => (
									<i
										// biome-ignore lint/suspicious/noArrayIndexKey: static decorative grid
										key={cell}
										className={SIEVE_KEPT.has(cell) ? "kept" : undefined}
									/>
								))}
							</div>
							<figcaption className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
								<span className="text-[var(--lp-body)]">
									{t("quality.filter.before")}
								</span>
								<span className="font-bold text-[var(--brand-blue)]">
									{t("quality.filter.after")}
								</span>
								<span className="text-xs text-[var(--text-muted)]">
									{t("quality.filter.example")}
								</span>
							</figcaption>
						</figure>
					</div>
				</div>
			</section>

			<section
				aria-labelledby="steps-title"
				className="lp-section border-t border-[var(--lp-rule)]"
			>
				<div className="lp-wrap">
					<h2 id="steps-title" className="lp-h2">
						{t("steps.title")}
					</h2>
					<ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
						{steps.map((step, i) => (
							<li key={step.title}>
								<span className="block border-b-2 border-[var(--lp-ink)] pb-3 text-5xl font-bold leading-none text-[var(--brand-blue)]">
									{i + 1}
								</span>
								<h3 className={`${itemTitleClass} mt-5`}>{step.title}</h3>
								<p className={itemBodyClass}>{step.body}</p>
							</li>
						))}
					</ol>
				</div>
			</section>

			<section
				aria-labelledby="trust-title"
				className="lp-section bg-[var(--lp-wash)]"
			>
				<div className="lp-wrap">
					<h2 id="trust-title" className="lp-h2">
						{t("trust.title")}
					</h2>
					<div className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
						{trustItems.map((item) => (
							<div
								key={item.title}
								className="border-t border-[var(--lp-ink)] pt-5"
							>
								<h3 className={itemTitleClass}>{item.title}</h3>
								<p className={itemBodyClass}>{item.body}</p>
							</div>
						))}
					</div>
					<p className="mt-10">
						<Link href="/pyscn-bot/privacy" className="lp-link">
							{t("trust.link")}
						</Link>
					</p>
				</div>
			</section>

			<section
				id="pricing"
				aria-labelledby="pricing-title"
				className="lp-section scroll-mt-16"
			>
				<div className="lp-wrap">
					<h2 id="pricing-title" className="lp-h2">
						{t("pricing.title")}
					</h2>
					<p className="lp-lede">{t("pricing.subtitle")}</p>
					<div className="mt-12 grid gap-6 lg:grid-cols-3">
						<div className="card flex flex-col p-7 sm:p-8">
							<h3 className="text-lg font-bold">{t("pricing.free._")}</h3>
							<p className="mt-4 flex h-14 items-baseline gap-1.5">
								<span className="text-5xl font-bold">$0</span>
								<span className="text-[var(--text-muted)]">
									{t("pricing.pro.unit")}
								</span>
							</p>
							<ul className="mt-6 mb-9 flex-grow space-y-3 border-t border-[var(--lp-rule)] pt-7">
								{(["feature1", "feature2", "feature3"] as const).map((f) => (
									<li key={f} className="lp-check">
										{t(`pricing.free.${f}`)}
									</li>
								))}
							</ul>
							<Cta
								label={t("pricing.free.cta")}
								plan="free"
								className="lp-button lp-button-quiet"
							/>
						</div>

						<div className="card flex flex-col !border-[var(--lp-ink)] p-7 shadow-[0_24px_48px_-28px_#0a173080] sm:p-8">
							<div className="flex items-baseline justify-between gap-3">
								<h3 className="text-lg font-bold">{t("pricing.pro._")}</h3>
								<span className="rounded-full bg-[var(--brand-blue-light)] px-3 py-1 text-xs font-bold text-[var(--brand-blue-active)]">
									{t("trial.badge")}
								</span>
							</div>
							<p className="mt-4 flex h-14 items-baseline gap-1.5">
								<span className="text-5xl font-bold">
									{t("pricing.pro.price")}
								</span>
								<span className="text-[var(--text-muted)]">
									{t("pricing.pro.unit")}
								</span>
							</p>
							<ul className="mt-6 mb-9 flex-grow space-y-3 border-t border-[var(--lp-rule)] pt-7">
								{(
									["feature1", "feature2", "feature3", "feature4"] as const
								).map((f) => (
									<li key={f} className="lp-check">
										{t(`pricing.pro.${f}`)}
									</li>
								))}
							</ul>
							<Cta
								label={t("pricing.pro.cta.button")}
								plan="pro"
								className="lp-button"
							/>
							{!isLoggedIn && (
								<p className="mt-3 text-center text-sm text-[var(--text-muted)]">
									{t("pricing.pro.cta._")}
								</p>
							)}
						</div>

						<div className="card flex flex-col p-7 sm:p-8">
							<h3 className="text-lg font-bold">{t("pricing.enterprise._")}</h3>
							<p className="mt-4 flex h-14 items-center text-3xl font-bold">
								{t("pricing.enterprise.price")}
							</p>
							<ul className="mt-6 mb-9 flex-grow space-y-3 border-t border-[var(--lp-rule)] pt-7">
								{enterpriseFeatures.map((feature) => (
									<li key={feature} className="lp-check">
										{feature}
									</li>
								))}
							</ul>
							<Link
								href="/pyscn-bot/contact"
								className="lp-button lp-button-quiet"
							>
								{t("pricing.enterprise.cta")}
							</Link>
							<p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
								{t("pricing.enterprise.note")}
							</p>
						</div>
					</div>
				</div>
			</section>

			<section
				aria-labelledby="engineers-title"
				className="border-y border-[var(--lp-rule)] py-12"
			>
				<div className="lp-wrap grid gap-6 md:grid-cols-[15rem_1fr] md:gap-8">
					<h2 id="engineers-title" className="text-xl font-bold">
						{t("engineers.title")}
					</h2>
					<div>
						<p className="max-w-[44em] leading-[1.85] text-[var(--lp-body)]">
							{t("engineers.body")}
						</p>
						<p className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
							<Link href="/pyscn-bot/how-it-works" className="lp-link">
								{t("engineers.howItWorks")}
							</Link>
							<a
								href={LINKS.docs}
								target="_blank"
								rel="noopener noreferrer"
								className="lp-link"
							>
								{t("engineers.docs")}
							</a>
							<a
								href={LINKS.monorepo}
								target="_blank"
								rel="noopener noreferrer"
								className="lp-link"
							>
								{t("engineers.source")}
							</a>
						</p>
					</div>
				</div>
			</section>

			<section
				id="faq"
				aria-labelledby="faq-title"
				className="lp-section scroll-mt-16"
			>
				<div className="lp-wrap grid gap-8 md:grid-cols-[15rem_1fr]">
					<h2 id="faq-title" className="lp-h2">
						{t("faq.title")}
					</h2>
					<div className="lp-faq divide-y divide-[var(--lp-rule)] border-y border-[var(--lp-rule)]">
						{faqs.map(({ q, a }) => (
							<details key={q}>
								<summary>{q}</summary>
								<p className="max-w-[44em] pb-6 leading-[1.85] text-[var(--lp-body)]">
									{a}
								</p>
							</details>
						))}
					</div>
				</div>
			</section>

			<section className="lp-ink py-16 sm:py-24">
				<div className="lp-wrap flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
					<div>
						<h2 className="lp-h2">{t("cta.title")}</h2>
						<p className="lp-lede">{t("cta.description")}</p>
					</div>
					<Cta
						label={t("cta.button")}
						plan="free"
						className="lp-button shrink-0"
					/>
				</div>
			</section>
		</main>
	);
}
