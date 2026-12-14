<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import { createBend, type BendInstance } from "elastixbend";

/**
 * The hero demonstrates the library instead of only describing it. The tabs
 * pick a preset, and the stage runs that exact snippet on a live surface:
 * edge bends an inner scroll box at its own edges, surface leans behind
 * page scroll velocity, drag follows the pointer inside its card.
 *
 * Surface deliberately uses the document scroller: the preset listens to
 * window scroll, and an inner box's scroll events never reach a bubble
 * listener on window (verified in Chromium), so `scroller: "self"` would
 * silently do nothing there.
 */
const { lang } = useData();
const isId = computed(() => lang.value.startsWith("id"));

const PRESETS = ["edge", "surface", "drag"] as const;
type PresetKey = (typeof PRESETS)[number];

const copy = computed(() =>
  isId.value
    ? {
        kicker: "Panggung langsung",
        tablist: "Bandingkan preset",
        region: "Demo preset langsung",
        top: "Atas",
        bottom: "Bawah — terus gulir",
        dragTitle: "Seret saya",
        dragHint: "Lalu lepaskan",
        presets: {
          edge: {
            driver: "Roda dan sentuh di tepi kotak",
            code: `createBend(viewport, {\n  preset: "edge",\n  scroller: "self",\n});`,
            note: "Gulir di dalam kotak sampai tepinya, lalu terus gulir. Kotak yang meregang, bukan halamannya.",
            heading: "Gulir sampai tepinya, lalu teruskan",
          },
          surface: {
            driver: "Kecepatan scroll halaman, apa pun penyebabnya",
            code: `createBend(track, {\n  preset: "surface",\n  lagFactor: 0.04,\n});`,
            note: "Sekarang gulir halamannya. Panel tertinggal di belakang kecepatan Anda lalu menyusul.",
            heading: "Panel ini mengikuti guliran halaman",
          },
          drag: {
            driver: "Pointer di dalam kartu",
            code: `.card { touch-action: none; }\n\ncreateBend(card, { preset: "drag" });`,
            note: "Pointer atau sentuhan hanya di dalam kartu. Stylesheet menyerahkan satu area kecil, bukan seluruh halaman.",
            heading: "Kartu mengikuti pointer",
          },
        } as Record<PresetKey, { driver: string; code: string; note: string; heading: string }>,
      }
    : {
        kicker: "Live stage",
        tablist: "Compare presets",
        region: "Live preset demo",
        top: "Top",
        bottom: "Bottom — keep scrolling",
        dragTitle: "Drag me",
        dragHint: "Then let go",
        presets: {
          edge: {
            driver: "Wheel and touch at the box edge",
            code: `createBend(viewport, {\n  preset: "edge",\n  scroller: "self",\n});`,
            note: "Scroll inside the box to its edge, then keep scrolling. The box stretches, the page does not.",
            heading: "Scroll to the edge, then keep going",
          },
          surface: {
            driver: "Page scroll velocity, whatever produced it",
            code: `createBend(track, {\n  preset: "surface",\n  lagFactor: 0.04,\n});`,
            note: "Now scroll the page. The panel trails behind your velocity and catches up.",
            heading: "This panel follows the page scroll",
          },
          drag: {
            driver: "A pointer inside the card",
            code: `.card { touch-action: none; }\n\ncreateBend(card, { preset: "drag" });`,
            note: "Pointer or touch inside the card only. The stylesheet gives up one small area, not the page.",
            heading: "The card follows the pointer",
          },
        } as Record<PresetKey, { driver: string; code: string; note: string; heading: string }>,
      },
);

const active = ref(0);
const activeKey = computed<PresetKey>(() => PRESETS[active.value]);
const activeCopy = computed(() => copy.value.presets[activeKey.value]);

const viewportEl = ref<HTMLElement | null>(null);
const trackEl = ref<HTMLElement | null>(null);
const cardEl = ref<HTMLElement | null>(null);

let bend: BendInstance | null = null;
let motionQuery: MediaQueryList | null = null;

function destroyBend(): void {
  bend?.destroy();
  bend = null;
}

function mountPreset(): void {
  destroyBend();
  if (motionQuery?.matches) return;
  if (activeKey.value === "edge" && viewportEl.value) {
    bend = createBend(viewportEl.value, { preset: "edge", scroller: "self" });
  } else if (activeKey.value === "surface" && trackEl.value) {
    bend = createBend(trackEl.value, { preset: "surface", lagFactor: 0.04 });
  } else if (activeKey.value === "drag" && cardEl.value) {
    bend = createBend(cardEl.value, { preset: "drag" });
  }
}

function select(index: number): void {
  active.value = (index + PRESETS.length) % PRESETS.length;
}

function onKeydown(event: KeyboardEvent, index: number): void {
  const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
  if (step === 0) return;
  event.preventDefault();
  const next = (index + step + PRESETS.length) % PRESETS.length;
  select(next);
  const buttons = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLButtonElement>("button");
  buttons?.[next]?.focus();
}

watch(active, async () => {
  await nextTick();
  mountPreset();
});

function onMotionChange(): void {
  mountPreset();
}

onMounted(() => {
  motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;
  motionQuery?.addEventListener?.("change", onMotionChange);
  mountPreset();
});

onBeforeUnmount(() => {
  destroyBend();
  motionQuery?.removeEventListener?.("change", onMotionChange);
});
</script>

<template>
  <div class="hero-stage">
    <div class="stage-controls">
      <p class="stage-kicker">{{ copy.kicker }}</p>
      <div class="preset-tablist" role="tablist" :aria-label="copy.tablist">
        <button
          v-for="(key, index) in PRESETS"
          :key="key"
          type="button"
          role="tab"
          :id="`preset-tab-${key}`"
          :aria-selected="active === index"
          :aria-controls="`preset-panel-${key}`"
          :tabindex="active === index ? 0 : -1"
          @click="select(index)"
          @keydown="onKeydown($event, index)"
        >
          {{ key }}
        </button>
      </div>

      <Transition name="stage-fade" mode="out-in">
        <div
          :key="activeKey"
          class="preset-panel"
          role="tabpanel"
          :id="`preset-panel-${activeKey}`"
          :aria-labelledby="`preset-tab-${activeKey}`"
        >
          <p class="preset-driver">{{ activeCopy.driver }}</p>
          <pre class="preset-code"><code>{{ activeCopy.code }}</code></pre>
          <p class="preset-note">{{ activeCopy.note }}</p>
        </div>
      </Transition>
    </div>

    <div
      class="stage-viewport"
      :tabindex="activeKey === 'edge' ? 0 : -1"
      role="region"
      :aria-label="copy.region"
    >
      <div v-if="activeKey === 'edge'" ref="viewportEl" class="stage-scroll" tabindex="-1">
        <div class="stage-track stage-track--tall">
          <p class="stage-marker">{{ copy.top }}</p>
          <h3 class="stage-heading">{{ activeCopy.heading }}</h3>
          <div class="stage-lines" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <p class="stage-marker">{{ copy.bottom }}</p>
        </div>
      </div>

      <div v-else-if="activeKey === 'surface'" class="stage-scroll">
        <div ref="trackEl" class="stage-track">
          <p class="stage-marker">{{ copy.top }}</p>
          <h3 class="stage-heading">{{ activeCopy.heading }}</h3>
          <div class="stage-lines" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <p class="stage-marker">{{ copy.bottom }}</p>
        </div>
      </div>

      <div v-else class="stage-dragzone">
        <div ref="cardEl" class="stage-card">
          <strong>{{ copy.dragTitle }}</strong>
          <span>{{ copy.dragHint }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
