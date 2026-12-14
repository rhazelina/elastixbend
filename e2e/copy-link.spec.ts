import { expect, test } from "@playwright/test";
import { open } from "./helpers";

test.describe("playground copy link", () => {
  test("copies the current configuration, including a slider change still in its debounce window", async ({
    page,
  }) => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "/edge.html?lang=en&stiffness=420");

    const button = page.locator(".copy-link");
    await expect(button).toHaveText("Copy link");

    await page.locator('input[name="stiffness"]').evaluate((el) => {
      const input = el as HTMLInputElement;
      input.value = "300";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    // Click inside the 250ms URL-write debounce: the copy must flush first.
    await button.click();

    await expect(button).toHaveText("Copied");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("stiffness=300");
    expect(copied).toContain("lang=en");
  });

  test("label follows the language toggle", async ({ page }) => {
    await open(page, "/edge.html");

    await expect(page.locator(".copy-link")).toHaveText("Salin tautan");
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.locator(".copy-link")).toHaveText("Copy link");

    await page.getByRole("button", { name: "Bahasa Indonesia" }).click();
    await expect(page.locator(".copy-link")).toHaveText("Salin tautan");
  });

  test("stays hidden with the dock in bare measurement mode", async ({ page }) => {
    await open(page, "/edge.html?bare=1");
    await expect(page.locator(".copy-link")).toBeHidden();
  });
});
