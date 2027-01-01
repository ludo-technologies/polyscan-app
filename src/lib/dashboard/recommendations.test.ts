import { describe, expect, it } from "vitest";
import { toEnterpriseRecommendations } from "./recommendations";

const SLA_DAYS = { critical: 3, high: 7, medium: 14, low: 30 };
const FirstSeenAt = "2026-10-01T09:00:00Z";

describe("toEnterpriseRecommendations", () => {
	it("files the backend's scanner findings under Security with a readable title", () => {
		const [secret, dependency] = toEnterpriseRecommendations(
			{
				issues: [
					{
						Type: "secret",
						Severity: "critical",
						File: "config/settings.py",
						Line: 36,
						Description: "generic-api-key",
						FirstSeenAt,
					},
					{
						Type: "vulnerable_dependency",
						Severity: "high",
						File: "requirements.txt",
						Description: "django 2.2.1",
						FirstSeenAt,
					},
				],
				recommendations: [],
			},
			SLA_DAYS,
		);

		expect(secret).toMatchObject({
			category: "Security",
			severity: "critical",
			title: "Credential committed to the repository (generic-api-key)",
		});
		expect(secret.suggestedAction).toContain("rotate");
		expect(dependency).toMatchObject({
			category: "Security",
			severity: "high",
			title: "Vulnerable dependency: django 2.2.1",
		});
	});

	it("maps the backend's quality issue types to their categories", () => {
		const categories = toEnterpriseRecommendations(
			{
				issues: [
					{ Type: "clone", Description: "87% similar blocks", FirstSeenAt },
					{
						Type: "circular_dependency",
						Description: "a imports b imports a",
						FirstSeenAt,
					},
					{
						Type: "arch_violation",
						Description: "ui reaches into storage",
						FirstSeenAt,
					},
				],
				recommendations: [],
			},
			SLA_DAYS,
		).map((r) => r.category);

		expect(categories.sort()).toEqual([
			"Architecture",
			"Dependency",
			"Duplication",
		]);
	});

	it.each([
		"Move the hardcoded secret out of deploy.yml",
		"Remove the hardcoded secrets from deploy.yml",
		"Stop logging database credentials",
		"Rotate the leaked API tokens",
		"Use bound parameters to prevent SQL injections",
	])("files free text under Security: %s", (text) => {
		const recommendations = toEnterpriseRecommendations(
			{
				issues: [{ Description: text, File: "a.yml", FirstSeenAt }],
				recommendations: [text, { title: text, evidence: "a.yml" }],
			},
			SLA_DAYS,
		);

		expect(recommendations).toHaveLength(3);
		for (const recommendation of recommendations) {
			expect(recommendation).toMatchObject({
				category: "Security",
				severity: "high",
			});
			expect(recommendation.suggestedAction).toContain("security fix");
		}
	});

	it("dates a finding from the audit that first reported it, and leaves LLM advice undated", () => {
		const [finding, advice] = toEnterpriseRecommendations(
			{
				issues: [
					{
						Type: "complexity",
						Severity: "high",
						File: "app/views.py",
						Description: "render",
						FirstSeenAt,
					},
				],
				recommendations: ["Add unit tests around the payment path"],
			},
			SLA_DAYS,
		);

		expect(finding.dueDate).toBe("2026-10-08");
		expect(advice.dueDate).toBeUndefined();
	});

	it("rejects a finding the backend did not date", () => {
		expect(() =>
			toEnterpriseRecommendations(
				{
					issues: [{ Type: "clone", Description: "x", FirstSeenAt: "" }],
				},
				SLA_DAYS,
			),
		).toThrow("FirstSeenAt");
	});
});
