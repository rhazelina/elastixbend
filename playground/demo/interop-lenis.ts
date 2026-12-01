import Lenis from "lenis";
import { createBend } from "../../src/index";
import type { BendInstance } from "../../src/types";
import { markReady } from "./harness";

const stage = document.querySelector<HTMLElement>("#stage");
const pullOut = document.querySelector<HTMLElement>("#pull");
const phaseOut = document.querySelector<HTMLElement>("#phase");
const scrollOut = document.querySelector<HTMLElement>("#scroll");

if (!stage) throw new Error("playground markup changed: #stage is missing");

const lenis = new Lenis({ autoRaf: false });

function frame(time: number): void {
  lenis.raf(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const bend: BendInstance = createBend(stage, { preset: "surface", debug: true });

bend.subscribe(() => {
  if (pullOut) pullOut.textContent = bend.state.pull.toFixed(2);
  if (phaseOut) phaseOut.textContent = bend.state.phase;
  if (scrollOut) scrollOut.textContent = String(Math.round(window.scrollY));
});

(window as unknown as { __interop: unknown }).__interop = { lenis, bend };

markReady();

window.addEventListener("beforeunload", () => bend.destroy());
