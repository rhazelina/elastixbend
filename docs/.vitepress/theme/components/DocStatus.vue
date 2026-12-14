<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";

/**
 * Feature-status callout, rendered from frontmatter by the `doc-before`
 * layout slot. A page declares `status` (and optionally `statusNote` for a
 * page-specific sentence); stable pages declare nothing and render nothing,
 * which keeps the sidebar the scan surface and the page the explanation.
 * The status set is checked against the sidebar map by
 * `docs/scripts/check-status.mjs`.
 */
type StatusKey = "new" | "updated" | "reworking" | "experimental" | "deprecated";

const VALID: ReadonlySet<string> = new Set(["new", "updated", "reworking", "experimental", "deprecated"]);

const { frontmatter, lang } = useData();
const isId = computed(() => lang.value.startsWith("id"));

const status = computed<StatusKey | null>(() => {
  const value = frontmatter.value.status;
  return typeof value === "string" && VALID.has(value) ? (value as StatusKey) : null;
});

const note = computed(() => {
  const value = frontmatter.value.statusNote;
  return typeof value === "string" && value.trim() !== "" ? value : null;
});

const copy = computed(() => {
  if (isId.value) {
    return {
      label: "Status fitur",
      new: { badge: "Baru", text: "Baru di Unreleased — belum ada di rilis stabil terakhir." },
      updated: { badge: "Diperbarui", text: "Diperbarui untuk Unreleased — perilakunya berubah dari rilis stabil terakhir." },
      reworking: { badge: "Re-Working", text: "Sedang dikerjakan ulang — halaman ini aktif direvisi dan dapat berubah." },
      experimental: { badge: "Eksperimental", text: "Eksperimental — API dapat berubah tanpa jaminan kompatibilitas." },
      deprecated: { badge: "Deprecated", text: "Deprecated — disiapkan untuk dihapus; lihat catatan versi di CHANGELOG." },
    }[status.value ?? "new"];
  }
  return {
    label: "Feature status",
    new: { badge: "New", text: "New in Unreleased — not in the latest stable release yet." },
    updated: { badge: "Updated", text: "Updated for Unreleased — its behaviour changed since the latest stable release." },
    reworking: { badge: "Re-Working", text: "Being reworked — this page is under active revision and may change." },
    experimental: { badge: "Experimental", text: "Experimental — the API may change without compatibility guarantees." },
    deprecated: { badge: "Deprecated", text: "Deprecated — scheduled for removal; see the version note in the CHANGELOG." },
  }[status.value ?? "new"];
});
</script>

<template>
  <aside
    v-if="status"
    class="doc-status"
    :class="`doc-status--${status}`"
    :aria-label="copy.label"
  >
    <span class="eb-status" :class="`eb-status--${status}`">{{ copy.badge }}</span>
    <p class="doc-status-text">
      {{ copy.text }}<span v-if="note"> {{ note }}</span>
      <a href="https://github.com/rhazelina/elastixbend/blob/main/CHANGELOG.md">CHANGELOG</a>
    </p>
  </aside>
</template>
