<script setup lang="ts">
import { computed } from "vue";

declare const __PLAYGROUND_URL__: string;

/**
 * Runs a playground demo inside a docs page. The demo source stays in the
 * playground, so the docs cannot drift from the tool people actually use.
 * The parent page never reaches into the iframe; it only supplies a URL.
 */
const props = withDefaults(
  defineProps<{
    demo: string;
    title?: string;
    height?: number;
  }>(),
  { title: "Interactive elastixbend demo", height: 620 },
);

const base = __PLAYGROUND_URL__;
const src = computed(() => `${base}/${props.demo}.html?embed=1&lang=en`);
const full = computed(() => `${base}/${props.demo}.html`);
</script>

<template>
  <figure class="playground-embed">
    <div class="playground-embed-bar">
      <span>Try it live</span>
      <a :href="full" target="_blank" rel="noopener">Open full playground</a>
    </div>
    <iframe
      :src="src"
      :height="height"
      :title="title"
      loading="lazy"
      referrerpolicy="no-referrer"
    />
    <figcaption>
      Change a slider, then repeat the gesture. The code above uses the same
      options.
    </figcaption>
  </figure>
</template>
