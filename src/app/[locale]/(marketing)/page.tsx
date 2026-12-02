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

const itemTitleClass = "text-lg font-bold leading-snug";
const itemBodyClass = "mt-2 leading-[1.85] text-[var(--text-secondary)]";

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

			<section className="lp-hero">
				<div className="lp-wrap grid items-center gap-12 pt-14 pb-16 sm:pt-20 sm:pb-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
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
						<p className="mt-5 text-sm text-[var(--text-secondary)]">
							{t("hero.freeNote")}
						</p>
					</div>
					<div className="mx-auto w-full max-w-xl min-w-0">
						<SampleReport />
					</div>
				</div>
			</section>

			<section aria-labelledby="outcomes-title" className="lp-section">
				<div className="lp-wrap">
					<h2 id="outcomes-title" className="lp-h2">
						{t("outcomes.title")}
					</h2>
					<div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[var(--lp-rule)]">
						{outcomes.map((item) => (
							<div
								key={item.title}
								className="md:px-8 md:first:pl-0 md:last:pr-0"
							>
								<h3 className={itemTitleClass}>{item.title}</h3>
								<p className={itemBodyClass}>{item.body}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section
				id="security"
				aria-labelledby="security-title"
				className="lp-security lp-section scroll-mt-16"
			>
				<div className="lp-wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
					<div>
						<h2 id="security-title" className="lp-h2">
							{t("security.title")}
						</h2>
						<p className="lp-lede">{t("security.lede")}</p>
					</div>
					<div>
						<ul className="divide-y divide-white/20 border-y border-white/20">
							{securityItems.map((item) => (
								<li key={item.title} className="py-7">
									<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
										<h3 className="text-xl font-bold leading-snug">
											{item.title}
										</h3>
										<span className="lp-scope text-[#c4cfdf]">
											{item.scope}
										</span>
									</div>
									<p className="mt-3 leading-[1.85] text-[#c4cfdf]">
										{item.body}
									</p>
								</li>
							))}
						</ul>
						<p className="mt-5 text-sm leading-relaxed text-[#9fb0c8]">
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
									<p className="leading-[1.85] text-[var(--text-secondary)]">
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

					<div className="mt-14 grid items-center gap-10 rounded-2xl bg-[var(--lp-wash)] p-7 sm:p-10 lg:grid-cols-2 lg:gap-16">
						<div>
							<h3 className="text-2xl font-black leading-snug">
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
								<span className="text-[var(--text-secondary)]">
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
								<span className="block border-b-2 border-[var(--lp-ink)] pb-3 text-5xl font-black leading-none text-[var(--brand-blue)]">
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
					<div className="mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
						<div className="flex flex-col rounded-2xl border border-[var(--lp-rule)] p-7 sm:p-9">
							<h3 className="text-lg font-bold">{t("pricing.free._")}</h3>
							<p className="mt-3 flex items-baseline gap-1.5">
								<span className="text-5xl font-black">$0</span>
								<span className="text-[var(--text-muted)]">
									{t("pricing.pro.unit")}
								</span>
							</p>
							<ul className="mt-7 mb-9 flex-grow space-y-3 border-t border-[var(--lp-rule)] pt-7">
								{(["feature1", "feature2", "feature3"] as const).map((f) => (
									<li key={f} className="leading-relaxed">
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

						<div className="flex flex-col rounded-2xl border-2 border-[var(--lp-ink)] p-7 sm:p-9">
							<div className="flex items-baseline justify-between gap-3">
								<h3 className="text-lg font-bold">{t("pricing.pro._")}</h3>
								<span className="text-sm font-bold text-[var(--brand-blue)]">
									{t("trial.badge")}
								</span>
							</div>
							<p className="mt-3 flex items-baseline gap-1.5">
								<span className="text-5xl font-black">
									{t("pricing.pro.price")}
								</span>
								<span className="text-[var(--text-muted)]">
									{t("pricing.pro.unit")}
								</span>
							</p>
							<ul className="mt-7 mb-9 flex-grow space-y-3 border-t border-[var(--lp-rule)] pt-7">
								{(
									["feature1", "feature2", "feature3", "feature4"] as const
								).map((f) => (
									<li key={f} className="leading-relaxed">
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
					</div>
				</div>
			</section>

			<section
				aria-labelledby="engineers-title"
				className="border-y border-[var(--lp-rule)] py-12"
			>
				<div className="lp-wrap grid gap-6 md:grid-cols-[15rem_1fr] md:gap-8">
					<h2 id="engineers-title" className="text-xl font-black">
						{t("engineers.title")}
					</h2>
					<div>
						<p className="max-w-[44em] leading-[1.85] text-[var(--text-secondary)]">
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
								<p className="max-w-[44em] pb-6 leading-[1.85] text-[var(--text-secondary)]">
									{a}
								</p>
							</details>
						))}
					</div>
				</div>
			</section>

			<section className="bg-[var(--brand-blue)] py-16 text-white sm:py-20">
				<div className="lp-wrap flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
					<div>
						<h2 className="lp-h2">{t("cta.title")}</h2>
						<p className="mt-4 max-w-[40em] leading-[1.85] text-white/85">
							{t("cta.description")}
						</p>
					</div>
					<Cta
						label={t("cta.button")}
						plan="free"
						className="lp-button shrink-0 !bg-white !text-[var(--brand-blue)] hover:!bg-[var(--lp-wash)]"
					/>
				</div>
			</section>
		</main>
	);
}
