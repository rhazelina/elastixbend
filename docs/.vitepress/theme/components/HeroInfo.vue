<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import ElasticWordmark from "./ElasticWordmark.vue";

/**
 * Replaces VitePress' default `home-hero-info` block. The wordmark is the one
 * animated element owned by this block; the tagline sits under it at a larger
 * measure, and the contract proof plus actions follow in the hero slots
 * rendered by VPHero around this block.
 */
const { frontmatter } = useData();
const tagline = computed(() => frontmatter.value.hero?.tagline ?? "");
</script>

<template>
  <div class="hero-info">
    <ElasticWordmark text="elastixbend" />
    <p v-if="tagline" class="hero-tagline" v-html="tagline"></p>
  </div>
</template>
