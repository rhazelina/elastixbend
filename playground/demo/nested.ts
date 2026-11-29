import { createBend } from "../../src/index";
import type { BendInstance } from "../../src/types";
import { markReady } from "./harness";

const pageStage = document.querySelector<HTMLElement>("#page-stage");
const gallery = document.querySelector<HTMLElement>("#gallery");
const pageOut = document.querySelector<HTMLElement>("#page-pull");
const galleryOut = document.querySelector<HTMLElement>("#gallery-pull");
const phaseOut = document.querySelector<HTMLElement>("#phase");

if (!pageStage || !gallery) throw new Error("playground markup changed: nested targets missing");

function watch(instance: BendInstance, out: HTMLElement | null): () => void {
  let pending = false;
  return instance.subscribe(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (out) out.textContent = instance.state.pull.toFixed(2);
      if (phaseOut) phaseOut.textContent = instance.state.phase;
    });
  });
}

const pageBand = createBend(pageStage, { preset: "edge", debug: true });
const galleryBand = createBend(gallery, {
  preset: "edge",
  axis: "x",
  scroller: "self",
  debug: true,
});

const unsubscribePage = watch(pageBand, pageOut);
const unsubscribeGallery = watch(galleryBand, galleryOut);

markReady();

window.addEventListener("beforeunload", () => {
  unsubscribePage();
  unsubscribeGallery();
  pageBand.destroy();
  galleryBand.destroy();
});
