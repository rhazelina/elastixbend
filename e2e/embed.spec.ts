import { expect, test } from "@playwright/test";
import { open } from "./helpers";

test.describe("playground embed mode", () => {
  test("hides standalone chrome but keeps the readout and controls", async ({ page }) => {
    await open(page, "/edge.html?embed=1");

    await expect(page.locator(".topbar")).toBeHidden();
    await expect(page.locator(".lang-toggle")).toBeHidden();
    await expect(page.locator(".readout")).toBeVisible();
    await expect(page.locator("#stage")).toBeVisible();
  });

  test("keeps the gesture working inside embed mode", async ({ page }) => {
    await open(page, "/edge.html?embed=1");

    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, -600);

    await expect
      .poll(async () => Number.parseFloat(await page.locator("#pull").innerText()))
      .toBeGreaterThan(2);
  });
});
