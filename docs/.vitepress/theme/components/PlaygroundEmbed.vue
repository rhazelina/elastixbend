<script setup lang="ts">
import { computed, ref } from "vue";
import { useData } from "vitepress";

declare const __PLAYGROUND_URL__;

/**
 * Runs a playground demo inside a docs page. The demo source stays in the
 * playground, so the docs cannot drift from the tool people actually use.
 * The iframe language follows the docs locale instead of forcing English:
 * Indonesian pages embed the demo in Indonesian, English pages in English.
 */
const props = withDefaults(
  defineProps<{
    demo: string;
    title?: string;
    height?: number;
  }>(),
  { title: "Interactive elastixbend demo", height: 620 },
);

const { lang } = useData();
const isId = computed(() => lang.value.startsWith("id"));
const embedLang = computed(() => (isId.value ? "id" : "en"));

const base = __PLAYGROUND_URL__;
const src = computed(() => `${base}/${props.demo}.html?embed=1&lang=${embedLang.value}`);
const full = computed(() => `${base}/${props.demo}.html`);
const frameEl = ref<HTMLIFrameElement | null>(null);

/**
 * The full playground continues from the embed's current configuration:
 * the demo encodes slider state in its own URL, and the same-origin frame
 * lets this page read it back. Cross-origin deployments fall through to
 * the plain link.
 */
function openFull(event: MouseEvent): void {
  try {
    const search = frameEl.value?.contentWindow?.location.search ?? "";
    if (!search) return;
    const params = new URLSearchParams(search);
    params.delete("embed");
    const qs = params.toString();
    if (!qs) return;
    event.preventDefault();
    window.open(`${base}/${props.demo}.html?${qs}`, "_blank", "noopener");
  } catch {
    // Cross-origin frame: the default href already points at the demo.
  }
}
const barLabel = computed(() => (isId.value ? "Coba langsung" : "Try it live"));
const fullLabel = computed(() => (isId.value ? "Buka playground penuh" : "Open full playground"));
const caption = computed(() =>
  isId.value
    ? "Ubah slider, lalu ulangi gesturnya. Kode di atas memakai opsi yang sama."
    : "Change a slider, then repeat the gesture. The code above uses the same options.",
);
</script>

<template>
  <figure class="playground-embed">
    <div class="playground-embed-bar">
      <span>{{ barLabel }}</span>
      <a :href="full" target="_blank" rel="noopener" @click="openFull">{{ fullLabel }}</a>
    </div>
    <iframe
      ref="frameEl"
      :src="src"
      :height="height"
      :title="title"
      loading="lazy"
      referrerpolicy="no-referrer"
      sandbox="allow-scripts allow-same-origin allow-popups"
    />
    <figcaption>
      {{ caption }}
    </figcaption>
  </figure>
</template>
