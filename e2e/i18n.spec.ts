import { expect, test } from "@playwright/test";
import { open } from "./helpers";

test.describe("playground language", () => {
  test("starts in Indonesian and switches to English", async ({ page }) => {
    await open(page, "/edge.html");

    await expect(page.locator("h1")).toHaveText("Gulir sampai atas, lalu terus gulir");
    await expect(page.locator("html")).toHaveAttribute("lang", "id");

    await page.getByRole("button", { name: "English" }).click();

    await expect(page.locator("h1")).toHaveText("Scroll to the top, then keep scrolling");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator(".topbar span").first()).toHaveText(
      "pull at the top or bottom edge",
    );
  });

  test("remembers the choice after a reload", async ({ page }) => {
    await open(page, "/edge.html");
    await page.getByRole("button", { name: "English" }).click();

    await page.reload();
    await expect(page.locator("h1")).toHaveText("Scroll to the top, then keep scrolling");

    await page.getByRole("button", { name: "Bahasa Indonesia" }).click();
    await expect(page.locator("h1")).toHaveText("Gulir sampai atas, lalu terus gulir");
  });

  test("accepts a language from the URL", async ({ page }) => {
    await open(page, "/drag.html?lang=en");
    await expect(page.locator("h1")).toHaveText("Drag the card below");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("keeps the toggle visible on the hub", async ({ page }) => {
    await page.goto("/");
    const toggle = page.locator("body > .lang-toggle");

    await expect(toggle).toBeVisible();
    const box = await toggle.boundingBox();
    expect(box?.y).toBeLessThan(100);

    await toggle.getByRole("button", { name: "English" }).click();
    await expect(page.locator(".lede").first()).toContainText(
      "Three presets, one core",
    );
  });
});
