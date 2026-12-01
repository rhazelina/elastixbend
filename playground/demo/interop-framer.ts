import { animate } from "framer-motion";
import { createBend } from "../../src/index";
import type { BendInstance } from "../../src/types";
import { markReady } from "./harness";

const card = document.querySelector<HTMLElement>("#card");
const box = document.querySelector<HTMLElement>("#framer-box");
const pullOut = document.querySelector<HTMLElement>("#pull");
const phaseOut = document.querySelector<HTMLElement>("#phase");

if (!card || !box) throw new Error("playground markup changed: interop card is missing");

// `cssVar` leaves the transform property to Framer Motion. The card's own CSS
// composes --bend-pull into its transform, and the animated child has its own.
const bend: BendInstance = createBend(card, {
  preset: "drag",
  autoTouchAction: true,
  render: "cssVar",
  debug: true,
});

animate(box, { y: 32, opacity: 1 }, { duration: 0.4, ease: "easeOut" });

bend.subscribe(() => {
  if (pullOut) pullOut.textContent = bend.state.pull.toFixed(2);
  if (phaseOut) phaseOut.textContent = bend.state.phase;
});

(window as unknown as { __interop: unknown }).__interop = { bend };

markReady();

window.addEventListener("beforeunload", () => bend.destroy());
