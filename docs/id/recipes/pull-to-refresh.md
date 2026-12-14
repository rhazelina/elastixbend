---
description: Gerakkan spinner refresh dari tarikan tepi tanpa membatalkan gestur scroll browser.
---

# Tarikan untuk menyegarkan

Tindakan refresh kustom yang dipicu oleh tarikan ke bawah yang disengaja di bagian
atas halaman. Band menggambar gerakannya; threshold menentukan kapan harus refresh.

## Kode

```css
html {
  overscroll-behavior-y: contain;
}

.refresh-indicator {
  opacity: calc(var(--pull, 0) / 60);
  transform: translateY(calc(var(--pull, 0) * 0.5 - 20px));
}
```

```ts
import { createBend } from "elastixbend";

const indicator = document.querySelector<HTMLElement>("#indicator")!;

const bend = createBend(document.querySelector<HTMLElement>("#content")!, {
  preset: "edge",
  render: "cssVar",
  max: { px: 80, ratio: 0.1 },
  threshold: { ratio: 0.6 },
  onArm: () => indicator.classList.add("ready"),
  onRelease: (state) => {
    indicator.classList.remove("ready");
    if (!state.armed) return;
    indicator.textContent = "Refreshing";
    refresh().finally(() => {
      indicator.textContent = "";
    });
  },
});

bend.subscribe((state) => {
  indicator.style.setProperty("--pull", String(state.progress * 60));
});

function refresh(): Promise<void> {
  return fetch("/api/fresh").then(() => undefined);
}
```

`render: "cssVar"` membiarkan transform milik konten itu sendiri dan hanya menulis
`--bend-pull`. Langganan menggunakan `state.progress`, sehingga indikator
berskala mengikuti band, bukan mengikuti jarak gestur mentah.

## Mengapa ini bekerja

`overscroll-behavior-y: contain` menekan refresh bawaan browser, yang tidak dapat
kita lakukan dari JavaScript tanpa membatalkan gestur. Threshold mengubah tarikan
visual menjadi niat: `onArm` menandai status siap, dan `onRelease` hanya terpicu
sekali dengan `state.armed` yang dipertahankan dalam salinan snapshot.

Karena `ratio` threshold relatif terhadap batas atas band yang dapat dicapai,
nilai `0.6` yang sama bekerja di ponsel dan di desktop.

## Coba sendiri

<PlaygroundEmbed demo="edge" title="Demo threshold tarikan untuk menyegarkan" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Referensi threshold](/id/reference/options#threshold)
- [Keterbatasan](/id/guide/limitations#native-pull-to-refresh)
