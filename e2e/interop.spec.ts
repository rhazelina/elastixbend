import { expect, test } from "@playwright/test";
import { open } from "./helpers";

const readPull = async (page: import("@playwright/test").Page): Promise<number> =>
  page.locator("#pull").innerText().then(Number.parseFloat);
const readPhase = async (page: import("@playwright/test").Page): Promise<string> =>
  page.locator("#phase").innerText();
const readScroll = async (page: import("@playwright/test").Page): Promise<number> =>
  page.locator("#scroll").innerText().then(Number.parseFloat);

test.describe("Lenis interop", () => {
  test("surface reads Lenis scroll and lets it finish", async ({ page }) => {
    await open(page, "/interop-lenis.html");

    await page.evaluate(() => {
      (window as unknown as { __interop: { lenis: { scrollTo: (y: number) => void } } })
        .__interop.lenis.scrollTo(600);
    });

    await expect.poll(() => readScroll(page)).toBeGreaterThan(100);
    await expect.poll(async () => Math.abs(await readPull(page)), { timeout: 3000 }).toBeGreaterThan(1);

    await expect.poll(() => readPhase(page), { timeout: 6000 }).toBe("idle");
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
    expect(await page.locator("#stage").evaluate((node) => node.style.transform)).toBe("");
  });
});

test.describe("Framer Motion interop", () => {
  test("cssVar composes with an animated child without taking its transform", async ({ page }) => {
    await open(page, "/interop-framer.html");

    const childTransform = (): Promise<string> =>
      page.locator("#framer-box").evaluate((node) => getComputedStyle(node).transform);

    await expect.poll(childTransform, { timeout: 3000 }).toContain("32");

    const box = await page.locator("#card").boundingBox();
    if (!box) throw new Error("interop card has no box");
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 60, { steps: 6 });

    await expect.poll(() => readPull(page)).toBeGreaterThan(10);
    const cardState = await page.locator("#card").evaluate((node) => ({
      inline: (node as HTMLElement).style.transform,
      variable: (node as HTMLElement).style.getPropertyValue("--bend-pull"),
      computed: getComputedStyle(node).transform,
    }));
    expect(cardState.inline).toBe("");
    expect(cardState.variable).not.toBe("");
    expect(cardState.computed).toContain("matrix");

    await page.mouse.up();
    await expect.poll(() => readPhase(page), { timeout: 3000 }).toBe("idle");
  });
});

test.describe("GSAP ScrollTrigger interop", () => {
  test("surface composes with a scrubbed animation", async ({ page }) => {
    await open(page, "/interop-gsap.html");

    const boxTransform = (): Promise<string> =>
      page.locator("#gsap-box").evaluate((node) => getComputedStyle(node).transform);
    const before = await boxTransform();

    for (let step = 1; step <= 20; step += 1) {
      await page.evaluate((y) => window.scrollTo(0, y), step * 30);
      await page.waitForTimeout(16);
    }

    await expect.poll(() => readScroll(page)).toBeGreaterThan(500);
    await expect.poll(async () => Math.abs(await readPull(page)), { timeout: 3000 }).toBeGreaterThan(1);
    expect(await boxTransform()).not.toBe(before);

    const stageTransform = await page
      .locator("#stage")
      .evaluate((node) => getComputedStyle(node).transform);
    expect(stageTransform).toContain("matrix");
  });
});
