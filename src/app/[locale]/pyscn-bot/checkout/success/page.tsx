import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ConfigYaml from "@/components/pyscn-bot/ConfigYaml";
import SetupPage, {
	SetupStep,
	SetupSteps,
} from "@/components/pyscn-bot/SetupPage";
import { LINKS } from "@/lib/links";
import { localizedAlternates } from "@/lib/localized-metadata";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale });
	const { canonical, languages } = localizedAlternates(
		locale,
		"/pyscn-bot/checkout/success",
	);
	return {
		title: `${t("checkout.success.title")} | Polyscan`,
		description: t("checkout.success.subtitle"),
		alternates: { canonical, languages },
		robots: { index: false, follow: false },
	};
}

export default async function CheckoutSuccessPage() {
	const t = await getTranslations();

	return (
		<SetupPage
			eyebrow={t("checkout.success.title")}
			title={t("checkout.success.subtitle")}
			lede={t("checkout.success.description")}
		>
			<SetupSteps>
				<SetupStep
					number="1"
					title={t("checkout.success.step1.title")}
					description={t("checkout.success.step1.description")}
				>
					<ConfigYaml className="rounded-xl" auditInterval="daily" />
				</SetupStep>
				<SetupStep
					number="2"
					title={t("checkout.success.step2.title")}
					description={t("checkout.success.step2.description")}
				/>
				<SetupStep
					number="3"
					title={t("checkout.success.step3.title")}
					description={t("checkout.success.step3.description")}
				>
					<a href={LINKS.appInstall} className="lp-link">
						{t("checkout.success.step3.button")}
					</a>
				</SetupStep>
			</SetupSteps>
		</SetupPage>
	);
}
