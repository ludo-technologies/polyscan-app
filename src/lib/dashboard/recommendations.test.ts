import { describe, expect, it } from "vitest";
import { toEnterpriseRecommendations } from "./recommendations";

describe("toEnterpriseRecommendations", () => {
	it("files the backend's scanner findings under Security with a readable title", () => {
		const [secret, dependency] = toEnterpriseRecommendations({
			issues: [
				{
					Type: "secret",
					Severity: "critical",
					File: "config/settings.py",
					Line: 36,
					Description: "generic-api-key",
				},
				{
					Type: "vulnerable_dependency",
					Severity: "high",
					File: "requirements.txt",
					Description: "django 2.2.1",
				},
			],
			recommendations: [],
		});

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
		const categories = toEnterpriseRecommendations({
			issues: [
				{ Type: "clone", Description: "87% similar blocks" },
				{ Type: "circular_dependency", Description: "a imports b imports a" },
				{ Type: "arch_violation", Description: "ui reaches into storage" },
			],
			recommendations: [],
		}).map((r) => r.category);

		expect(categories.sort()).toEqual([
			"Architecture",
			"Dependency",
			"Duplication",
		]);
	});
});
