import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createBend } from "../../src/index";
import type { BendInstance } from "../../src/types";
import { markReady } from "./harness";

const stage = document.querySelector<HTMLElement>("#stage");
const box = document.querySelector<HTMLElement>("#gsap-box");
const pullOut = document.querySelector<HTMLElement>("#pull");
const phaseOut = document.querySelector<HTMLElement>("#phase");
const scrollOut = document.querySelector<HTMLElement>("#scroll");

if (!stage || !box) throw new Error("playground markup changed: GSAP targets missing");

gsap.registerPlugin(ScrollTrigger);

const bend: BendInstance = createBend(stage, {
  preset: "surface",
  render: "cssVar",
  debug: true,
});

gsap.to(box, {
  rotation: 180,
  opacity: 1,
  scrollTrigger: {
    trigger: box,
    start: "top 85%",
    end: "top 25%",
    scrub: true,
  },
});
ScrollTrigger.refresh();

bend.subscribe(() => {
  if (pullOut) pullOut.textContent = bend.state.pull.toFixed(2);
  if (phaseOut) phaseOut.textContent = bend.state.phase;
  if (scrollOut) scrollOut.textContent = String(Math.round(window.scrollY));
});

(window as unknown as { __interop: unknown }).__interop = { bend, gsap, ScrollTrigger };

markReady();

window.addEventListener("beforeunload", () => {
  bend.destroy();
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});
