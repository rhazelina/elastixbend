import { createBend } from "../../src/index";
import { attachScrollIndicator } from "../../src/scroll-indicator";
import { markReady } from "./harness";

const params = new URLSearchParams(location.search);
const off = params.has("off");

const stage = document.querySelector<HTMLElement>("#stage");
const panel = document.querySelector<HTMLElement>("#panel");

if (!stage) throw new Error("playground markup changed: #stage is missing");
const stageElement = stage;

// `?off=1` is the measurement baseline: same page, no library instance.
if (!off) {
  const bend = createBend(stageElement, { preset: "edge", debug: true });
  const pageIndicator = attachScrollIndicator({ bend });
  const panelIndicator = panel ? attachScrollIndicator({ scroller: panel }) : null;
  markReady();

  window.addEventListener("beforeunload", () => {
    panelIndicator?.destroy();
    pageIndicator.destroy();
    bend.destroy();
  });
}
