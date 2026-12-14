---
description: Tutup sheet pada gesekan yang disengaja menggunakan threshold kecepatan dan jarak.
---

# Gesek untuk menutup

Sheet bawah yang mengikuti jari dan keluar dari layar ketika gesturnya cukup
panjang atau cukup cepat. Seretan yang pendek dan lambat kembali dengan pegas.

## Kode

```ts
import { createBend } from "elastixbend";

const sheet = document.querySelector<HTMLElement>("#sheet")!;

createBend(sheet, {
  preset: "drag",
  dragMaxRatio: 0.6,
  autoTouchAction: true,
  threshold: { ratio: 0.45, velocity: 900 },
  onArm: () => sheet.classList.add("will-dismiss"),
  onRelease: (state) => {
    sheet.classList.remove("will-dismiss");
    if (state.armed) dismiss(sheet);
  },
});

function dismiss(node: HTMLElement): void {
  node.classList.add("dismissed");
  node.addEventListener("transitionend", () => node.remove(), { once: true });
}
```

```css
.sheet {
  touch-action: none;
  transition: opacity 180ms ease;
}

.sheet.dismissed {
  opacity: 0;
}
```

## Mengapa dua threshold

`ratio` menangkap tarikan lambat dan disengaja melewati 45 persen perjalanan sheet
itu sendiri. `velocity` menangkap jentikan yang tidak pernah mencapai sejauh itu.
Salah satu dari keduanya mengaktifkan gestur, sehingga `state.armed` adalah satu
keputusan saat dilepas.

Batas atasnya adalah yang lebih kecil antara `max` dan `dragMaxRatio × sheet height`.
Artinya nilai `0.45` yang sama mempertahankan maknanya di ponsel dan di tablet.

## Catatan

Hapus deklarasi `touch-action` dari CSS ketika Anda meneruskan
`autoTouchAction: true`; mempertahankan keduanya tidak berbahaya tetapi berlebihan.
Pertahankan transition milik sheet sendiri pada opacity daripada transform, karena
renderer `transform` menguasai properti transform selama instance hidup.

## Coba sendiri

<PlaygroundEmbed demo="drag" title="Demo gesek untuk menutup" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Kartu pegas](/id/recipes/spring-card)
- [Referensi threshold](/id/reference/options#threshold)
