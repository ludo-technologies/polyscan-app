import Link from "next/link";
import { LINKS } from "@/lib/links";

export default function PostCta() {
	return (
		<aside aria-label="Try pyscn" className="card mt-14 p-6 sm:p-8">
			<p className="mb-2 text-xs font-medium text-[var(--text-muted)]">
				Try it on your repository
			</p>
			<h2 className="mb-3 text-xl font-bold tracking-tight text-[var(--text-primary)]">
				See what Ruff, mypy, and pytest miss
			</h2>
			<p className="mb-4 leading-relaxed text-[var(--text-secondary)]">
				pyscn reports duplicated code, complexity, dead code, and dependency
				violations in Python. Run it once as a CLI, or install the GitHub App to
				audit your repository on a schedule and report in a GitHub issue.
			</p>
			<pre className="mb-5 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 font-mono text-sm text-[var(--text-primary)]">
				<code>uvx pyscn analyze .</code>
			</pre>
			<div className="flex flex-wrap gap-3">
				<Link
					href="/"
					className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--brand-blue)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-blue-hover)]"
				>
					Install the GitHub App
				</Link>
				<a
					href={LINKS.pyscn}
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-light)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-blue)]"
				>
					pyscn on GitHub
				</a>
			</div>
		</aside>
	);
}
