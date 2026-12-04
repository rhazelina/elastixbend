import { activeTaskCount } from "../../src/scheduler";
import { initI18n } from "./i18n";

initI18n();

/**
 * Playground-only harness hooks.
 *
 * `?bare=1` hides the readout and controls so a measurement run sees the
 * library's own work and nothing else. The debug handle exposes the scheduler
 * so a measurement can prove the frame loop sleeps when the band is idle.
 */
const params = new URLSearchParams(location.search);
export const bare = params.has("bare");
export const embed = params.has("embed");

if (bare) document.body.classList.add("bare");
if (embed) document.body.classList.add("embed");

(window as unknown as { __bendDebug?: unknown }).__bendDebug = {
  activeTaskCount,
};

/**
 * Set only after `createBend` has returned. The HTML contains the readout
 * before the module runs, so waiting for the element alone lets a fast test
 * send its first gesture into a page that has no listeners yet. This is most
 * visible on a cold WebKit page.
 */
export function markReady(): void {
  document.body.dataset.bendReady = "1";
}

// The visual readout updates every frame, so it stays aria-live="off" to avoid
// flooding a screen reader. This companion announces only phase changes.
const phaseStatus = document.createElement("span");
phaseStatus.className = "sr-only";
phaseStatus.setAttribute("aria-live", "polite");
phaseStatus.setAttribute("aria-atomic", "true");
document.body.append(phaseStatus);

const phaseReadout = document.querySelector<HTMLElement>("#phase");
if (phaseReadout) {
  let announced = phaseReadout.textContent;
  new MutationObserver(() => {
    const next = phaseReadout.textContent;
    if (next === announced) return;
    announced = next;
    phaseStatus.textContent = `phase: ${next ?? "idle"}`;
  }).observe(phaseReadout, { childList: true, characterData: true, subtree: true });
}
