import { activeTaskCount } from "../../src/scheduler";
import { initI18n, onLanguageChange, t } from "./i18n";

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

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Sandboxed or insecure contexts can refuse the async clipboard API.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  } catch {
    return false;
  }
}

// The dock button copies the page URL exactly as it stands, presets and
// slider state included. It is the share path for a tuned configuration,
// so it flushes any pending URL write before reading location.href.
const dock = document.querySelector<HTMLElement>(".dock");
if (dock && !bare) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-link";

  let feedbackKey: "copied" | "copy_failed" | null = null;
  let feedbackTimer: ReturnType<typeof setTimeout> | null = null;
  const renderLabel = (): void => {
    button.textContent = feedbackKey ? t(feedbackKey) : t("copy_link");
  };
  renderLabel();

  onLanguageChange(() => {
    feedbackKey = null;
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = null;
    renderLabel();
  });

  button.addEventListener("click", async () => {
    window.dispatchEvent(new Event("elastixbend:flush-config-url"));
    const copied = await copyText(location.href);
    feedbackKey = copied ? "copied" : "copy_failed";
    renderLabel();
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      feedbackKey = null;
      feedbackTimer = null;
      renderLabel();
    }, 1600);
  });

  const controlsHost = dock.querySelector(".controls-host");
  if (controlsHost) dock.insertBefore(button, controlsHost);
  else dock.append(button);
}
