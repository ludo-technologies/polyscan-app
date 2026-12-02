import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { RepositorySummary } from "@/lib/dashboard/types";
import { LINKS } from "@/lib/links";
import GradeBadge from "./GradeBadge";
import { Panel } from "./primitives";

const headClass = "px-4 py-3 text-xs font-medium text-[var(--text-muted)]";
const numberClass =
	"px-5 py-4 text-center text-sm tabular-nums text-[var(--text-primary)]";

/* Quality scores, shown as the table gets room. Security stays visible at
   every width. */
const DETAIL_COLUMNS = [
	{ key: "complexity", score: "complexityScore", show: "md:table-cell" },
	{ key: "duplication", score: "duplicationScore", show: "md:table-cell" },
	{ key: "deadCode", score: "deadCodeScore", show: "lg:table-cell" },
	{ key: "architecture", score: "architectureScore", show: "lg:table-cell" },
] as const;

export default function RepositoryTable({
	repositories,
}: {
	repositories: RepositorySummary[];
}) {
	const t = useTranslations("dashboard");
	const format = useFormatter();

	if (repositories.length === 0) {
		return (
			<Panel className="p-8 text-center">
				<p className="text-[var(--text-secondary)]">{t("noReports")}</p>
				<p className="mt-2 text-sm text-[var(--text-muted)]">
					{t("installApp")}{" "}
					<a
						href={LINKS.appInstall}
						className="text-[var(--brand-blue)] hover:text-[var(--brand-blue-hover)]"
					>
						GitHub
					</a>
				</p>
			</Panel>
		);
	}

	return (
		<Panel className="overflow-x-auto">
			<table className="w-full">
				<thead>
					<tr className="border-b border-[var(--border-subtle)]">
						<th scope="col" className={`${headClass} text-left`}>
							{t("repository")}
						</th>
						<th scope="col" className={`${headClass} text-center`}>
							{t("grade")}
						</th>
						<th scope="col" className={`${headClass} text-center`}>
							{t("health")}
						</th>
						<th scope="col" className={`${headClass} text-center`}>
							{t("security")}
						</th>
						{DETAIL_COLUMNS.map(({ key, show }) => (
							<th
								key={key}
								scope="col"
								className={`${headClass} hidden text-center ${show}`}
							>
								{t(key)}
							</th>
						))}
						<th scope="col" className={`${headClass} text-right`}>
							{t("lastReport")}
						</th>
					</tr>
				</thead>
				<tbody>
					{repositories.map((repo) => (
						<tr
							key={repo.repoName}
							className="border-b border-[var(--border-subtle)] transition-colors last:border-b-0 hover:bg-[var(--bg-subtle)]"
						>
							<td className="px-5 py-4">
								<Link
									href={`/pyscn-bot/account/repo/${encodeURIComponent(repo.repoName)}`}
									className="font-bold text-[var(--brand-blue)] hover:text-[var(--brand-blue-hover)]"
								>
									{repo.repoName}
								</Link>
							</td>
							<td className="px-5 py-4 text-center">
								<GradeBadge grade={repo.grade} />
							</td>
							<td className={`${numberClass} font-bold`}>{repo.healthScore}</td>
							<td className={numberClass}>
								<div className="leading-tight">
									<div>{repo.securityScore}</div>
									<div
										className="text-xs"
										style={{
											color:
												repo.securityIssues > 0
													? "var(--reading-over)"
													: "var(--text-muted)",
										}}
									>
										{t("issueCount", { count: repo.securityIssues })}
									</div>
								</div>
							</td>
							{DETAIL_COLUMNS.map(({ key, score, show }) => (
								<td key={key} className={`${numberClass} hidden ${show}`}>
									{repo[score]}
								</td>
							))}
							<td className="px-5 py-4 text-right text-sm text-[var(--text-muted)]">
								{format.dateTime(new Date(repo.periodEnd), {
									dateStyle: "medium",
								})}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</Panel>
	);
}
