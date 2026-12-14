<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";
import { useRoute } from "vitepress";
import type { ScrollIndicatorHandle } from "elastixbend/scroll-indicator";

/**
 * Dogfoods `elastixbend/scroll-indicator` on the docs site itself: one
 * transient pill for the document, mounted once in the `layout-top` slot so
 * it survives SPA navigation, and destroyed with the app.
 *
 * The library is imported dynamically in `onMounted`, so the SSR build never
 * evaluates it and its chunk stays off the server-render path. The instance
 * is deliberately standalone (no bend pinned to the page shell): the pill
 * reads scroll velocity only, and a site-wide bend would turn the nav's
 * containing block into a moving target.
 */
let handle: ScrollIndicatorHandle | null = null;
let cancelled = false;

const route = useRoute();

onMounted(async () => {
  const { attachScrollIndicator } = await import("elastixbend/scroll-indicator");
  if (cancelled) return;
  handle = attachScrollIndicator({
    inset: 10,
    thickness: 12,
    idleFadeMs: 900,
  });
});

// A route change swaps the page height without a resize event reaching the
// indicator's cached sizes in every browser, so re-measure on navigation.
watch(
  () => route.path,
  () => handle?.refresh(),
);

onBeforeUnmount(() => {
  cancelled = true;
  handle?.destroy();
  handle = null;
});
</script>

<template>
  <span hidden aria-hidden="true" />
</template>
