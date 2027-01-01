import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LanguageSwitcher from "./LanguageSwitcher";

const url = vi.hoisted(() => ({ pathname: "/", search: "" }));

vi.mock("next/navigation", async (importOriginal) => ({
	...(await importOriginal<typeof import("next/navigation")>()),
	usePathname: () => url.pathname,
	useSearchParams: () => new URLSearchParams(url.search),
}));

async function openMenu(locale: string) {
	render(
		<NextIntlClientProvider locale={locale}>
			<LanguageSwitcher />
		</NextIntlClientProvider>,
	);
	await userEvent.click(screen.getByRole("button"));
}

function hrefOf(name: string) {
	return screen.getByRole("link", { name }).getAttribute("href");
}

describe("LanguageSwitcher", () => {
	beforeEach(() => {
		url.pathname = "/pyscn-bot/installed";
		url.search = "";
	});

	/* The post-install page picks its copy from ?setup_action= and
	   ?subscription=, so a link without them shows a different message. */
	it.each([
		"setup_action=request",
		"subscription=confirmed",
	])("keeps ?%s when switching language", async (search) => {
		url.search = search;
		await openMenu("en");
		expect(hrefOf("日本語")).toBe(`/ja/pyscn-bot/installed?${search}`);
		expect(hrefOf("中文")).toBe(`/zh/pyscn-bot/installed?${search}`);
	});

	it("keeps the query when leaving a prefixed locale", async () => {
		url.pathname = "/ja/pyscn-bot/installed";
		url.search = "setup_action=request";
		await openMenu("ja");
		expect(hrefOf("English")).toBe(
			"/en/pyscn-bot/installed?setup_action=request",
		);
	});

	it("links to the bare path when there is no query", async () => {
		await openMenu("en");
		expect(hrefOf("日本語")).toBe("/ja/pyscn-bot/installed");
	});
});
