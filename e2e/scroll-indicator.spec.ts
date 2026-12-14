import { expect, test } from "@playwright/test";
import { open } from "./helpers";

const pillOpacity = (selector: string) =>
  `getComputedStyle(document.querySelector('${selector}')).opacity`;

const pagePill = "body > [data-elastixbend-scroll-indicator]";

test.describe("scroll indicator", () => {
  test("appears while scrolling, stretches, then fades", async ({ page }) => {
    await open(page, "/scroll-indicator.html");

    const pill = page.locator(pagePill);
    await expect(pill).toBeHidden();

    await page.mouse.move(400, 400);
    for (let index = 0; index < 6; index += 1) {
      await page.mouse.wheel(0, 500);
      await page.waitForTimeout(30);
    }

    await expect.poll(() => page.evaluate(pillOpacity(pagePill))).toBe("1");

    const transform = await pill
      .locator("[data-elastixbend-scroll-thumb]")
      .evaluate((node) => (node as HTMLElement).style.transform);
    expect(transform).toContain("scaleY");

    // Transient by design: the companion pill leaves, the native scrollbar stays.
    await expect
      .poll(() => page.evaluate(pillOpacity(pagePill)), { timeout: 5000 })
      .toBe("0");
  });

  test("never intercepts a click at the pill", async ({ page }) => {
    await open(page, "/scroll-indicator.html");

    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(150);

    const hit = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>(
        "body > [data-elastixbend-scroll-indicator]",
      )!;
      const box = root.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return {
        isPill: hit === root || root.contains(hit),
        pointerEvents: getComputedStyle(root).pointerEvents,
      };
    });

    expect(hit.pointerEvents).toBe("none");
    expect(hit.isPill).toBe(false);
  });

  test("leaves the native scrollbar styling alone", async ({ page }) => {
    await open(page, "/scroll-indicator.html");

    const before = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollbarWidth,
    );
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
    const after = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollbarWidth,
    );

    expect(after).toBe(before);
  });

  test("rides inside a local scroller without changing its scroll range", async ({ page }) => {
    await open(page, "/scroll-indicator.html");

    const result = await page.evaluate(async () => {
      const panel = document.querySelector<HTMLElement>("#panel")!;
      const rangeBefore = panel.scrollHeight - panel.clientHeight;
      panel.scrollTop = 300;
      await new Promise((resolve) => setTimeout(resolve, 350));
      const rangeAfter = panel.scrollHeight - panel.clientHeight;
      const root = panel.querySelector<HTMLElement>("[data-elastixbend-scroll-indicator]");
      return {
        rangeBefore,
        rangeAfter,
        inside: root !== null,
        opacity: root ? getComputedStyle(root).opacity : null,
        position: root?.style.position ?? null,
      };
    });

    expect(result.inside).toBe(true);
    expect(result.position).toBe("absolute");
    expect(result.opacity).toBe("1");
    expect(result.rangeAfter).toBe(result.rangeBefore);
  });
});
