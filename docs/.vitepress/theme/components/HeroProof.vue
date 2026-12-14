<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";

/**
 * The scroll contract as a horizontal strip at the foot of the hero. The
 * animated proof lives in the wordmark and the stage below; this strip only
 * states the contract in plain text.
 */
const { lang } = useData();
const isId = computed(() => lang.value.startsWith("id"));
const facts = computed(() =>
  isId.value
    ? [
        { label: "masukan", value: "listener pasif" },
        { label: "gulir", value: "tidak pernah ditulis" },
        { label: "gestur", value: "terserah Anda untuk melepasnya" },
      ]
    : [
        { label: "input", value: "passive listeners" },
        { label: "scroll", value: "never written" },
        { label: "gesture", value: "yours to give up" },
      ],
);
const line = computed(() =>
  isId.value ? "Satu gestur. Satu tarikan yang menepi." : "One gesture. One settled pull.",
);
</script>

<template>
  <aside class="hero-proof" :aria-label="isId ? 'Kontrak gulir' : 'The scroll contract'">
    <p class="hero-proof-line">{{ line }}</p>
    <dl class="hero-proof-facts">
      <div v-for="fact in facts" :key="fact.label" class="hero-proof-fact">
        <dt>{{ fact.label }}</dt>
        <dd>{{ fact.value }}</dd>
      </div>
    </dl>
  </aside>
</template>
