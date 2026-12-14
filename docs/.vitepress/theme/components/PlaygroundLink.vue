<script setup lang="ts">
import { useData } from "vitepress";
import { computed } from "vue";

declare const __PLAYGROUND_URL__;

/**
 * Every guide and how-to ends with the same next step. The target changes with
 * the page, so readers do not have to guess which demo proves the point.
 * Both the demo label and the sentence follow the docs locale.
 */
const { page, lang } = useData();
const isId = computed(() => lang.value.startsWith("id"));

const demo = computed(() => {
  const path = page.value.relativePath;
  if (isId.value) {
    if (path.includes("draggable")) return { page: "drag.html", label: "demo drag" };
    if (path.includes("horizontal")) return { page: "edge-x.html", label: "demo horizontal" };
    if (path.includes("lean-behind")) return { page: "surface.html", label: "demo surface" };
    if (path.includes("react-")) return { page: "index.html", label: "playground" };
    return { page: "edge.html", label: "demo edge" };
  }
  if (path.includes("draggable")) return { page: "drag.html", label: "the drag demo" };
  if (path.includes("horizontal")) return { page: "edge-x.html", label: "the horizontal demo" };
  if (path.includes("lean-behind")) return { page: "surface.html", label: "the surface demo" };
  if (path.includes("react-")) return { page: "index.html", label: "the playground" };
  return { page: "edge.html", label: "the edge demo" };
});

/* The standalone hub defaults to Indonesian; carry the docs locale so an
   English article does not land its reader in the wrong language. */
const url = `${__PLAYGROUND_URL__.replace(/\/$/, "")}/?lang=${isId.value ? "id" : "en"}`;
const kicker = computed(() => (isId.value ? "Coba" : "Try it"));
const action = computed(() => (isId.value ? "Buka playground" : "Open playground"));
const sentence = computed(() =>
  isId.value
    ? `Buka ${demo.value.label} untuk mengubah angka dan mengulangi gesturnya.`
    : `Open ${demo.value.label} to change the numbers and repeat the gesture.`,
);
</script>

<template>
  <aside class="playground-link" :aria-label="isId ? 'Langkah berikutnya' : 'Next step'">
    <div>
      <p class="playground-kicker">{{ kicker }}</p>
      <p class="playground-text">
        {{ sentence }}
      </p>
    </div>
    <a :href="url" class="playground-action">{{ action }}</a>
  </aside>
</template>
