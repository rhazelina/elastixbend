export interface ControlSpec {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  /** When present the control renders as a select instead of a slider. */
  choices?: Array<{ label: string; value: number }>;
}

export interface ControlState {
  [key: string]: number;
}

/**
 * A shared configuration travels in the URL under the spec keys themselves
 * (`?stiffness=260&curve=1`). The spec is the only validator: a value the
 * spec would not render (non-numeric, out of range, unknown choice) falls
 * back to the demo default instead of throwing or clamping silently into a
 * state the slider does not show. In-range off-step values snap to the
 * nearest step so the state always equals what the control displays.
 * Unknown parameters (lang, embed, bare, bench keys) are preserved.
 */
function resolveInitialValue(spec: ControlSpec, params: URLSearchParams): number {
  const raw = params.get(spec.key);
  if (raw === null) return spec.value;
  const next = Number(raw);
  if (!Number.isFinite(next)) return spec.value;
  if (spec.choices) {
    return spec.choices.some((choice) => choice.value === next) ? next : spec.value;
  }
  if (next < spec.min || next > spec.max) return spec.value;
  const snapped = spec.min + Math.round((next - spec.min) / spec.step) * spec.step;
  return Number(Math.min(spec.max, Math.max(spec.min, snapped)).toFixed(6));
}

/**
 * Minimal control panel. It exists to tune the feel, so it deliberately
 * recreates the instance on change: options are read once at mount, and
 * hot-swapping them would hide the cost of a real remount.
 */
export function mountControls(
  host: HTMLElement,
  specs: ControlSpec[],
  onChange: (state: ControlState) => void,
): void {
  const state: ControlState = {};
  const form = document.createElement("form");
  form.className = "controls";
  form.setAttribute("aria-label", "Parameter");

  const params = new URLSearchParams(location.search);
  let writeTimer: ReturnType<typeof setTimeout> | null = null;
  const writeUrlNow = (): void => {
    if (writeTimer) clearTimeout(writeTimer);
    writeTimer = null;
    const next = new URLSearchParams(location.search);
    for (const spec of specs) next.set(spec.key, String(state[spec.key]));
    history.replaceState(null, "", `${location.pathname}?${next.toString()}`);
  };
  const scheduleUrlWrite = (): void => {
    if (writeTimer) clearTimeout(writeTimer);
    writeTimer = setTimeout(writeUrlNow, 250);
  };
  // A copy action must not read a URL that is still waiting out its debounce.
  window.addEventListener("elastixbend:flush-config-url", writeUrlNow);

  for (const spec of specs) {
    const initial = resolveInitialValue(spec, params);
    state[spec.key] = initial;

    const field = document.createElement("label");
    field.className = "control";

    const name = document.createElement("span");
    name.textContent = spec.label;

    const value = document.createElement("output");
    value.textContent = spec.choices ? choices(spec, initial) : format(initial);

    if (spec.choices) {
      const select = document.createElement("select");
      select.name = spec.key;
      for (const choice of spec.choices) {
        const option = document.createElement("option");
        option.value = String(choice.value);
        option.textContent = choice.label;
        option.selected = choice.value === initial;
        select.append(option);
      }
      select.addEventListener("change", () => {
        const next = Number(select.value);
        state[spec.key] = next;
        value.textContent = choices(spec, next);
        scheduleUrlWrite();
        onChange({ ...state });
      });
      field.append(name, value, select);
      form.append(field);
      continue;
    }

    const input = document.createElement("input");
    input.type = "range";
    input.name = spec.key;
    input.min = String(spec.min);
    input.max = String(spec.max);
    input.step = String(spec.step);
    input.value = String(initial);
    input.addEventListener("input", () => {
      const next = Number(input.value);
      state[spec.key] = next;
      value.textContent = format(next);
      scheduleUrlWrite();
      onChange({ ...state });
    });

    field.append(name, value, input);
    form.append(field);
  }

  host.append(form);

  // Apply the URL-resolved state once. Demos mount a default instance
  // before this panel exists, so without this a shared link would show
  // tuned sliders while the bend still runs the defaults.
  onChange({ ...state });
}

function format(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function choices(spec: ControlSpec, value: number): string {
  return spec.choices?.find((choice) => choice.value === value)?.label ?? format(value);
}
