---
description: Salin setup edge singkat yang memberi halaman nuansa tarikan karet tanpa mengambil alih scroll.
---

# Overscroll bergaya iOS

Halaman yang mendorong balik di bagian atas dan bawah, sementara scrollbar,
keyboard, trackpad, dan screen reader tetap bekerja.

## Kode

```ts
import { createBend } from "elastixbend";

const bend = createBend(document.querySelector<HTMLElement>("#content")!, {
  preset: "edge",
  resistance: { wheel: 5, touch: 3 },
  curve: "ease",
  max: { px: 100, ratio: 0.14 },
  spring: { stiffness: 220, damping: 26 },
});
```

```css
html {
  overscroll-behavior-y: contain;
}
```

## Mengapa ini bekerja

`edge` hanya membaca posisi scroll native. Preset ini menarik saat dokumen sudah
berada di tepi dan melepaskan setelah periode tenang, sehingga browser tetap melakukan
scroll yang sebenarnya. `curve: "ease"` memberikan hasil yang semakin kecil pada
gestur yang panjang, yang lebih dekat ke tarikan karet daripada clamp keras.

Baris CSS ini menahan bounce dan gestur refresh bawaan browser. Tanpanya,
beberapa browser mobile menggambar tarikan karet kedua di atas tarikan ini.

## Sesuaikan

Tingkatkan `resistance.touch` untuk rasa jari yang lebih berat. Turunkan `damping`
untuk penyelesaian yang lebih lama. Jaga `max.ratio` di bawah `0.2` agar ponsel
tidak mendapatkan tarikan sebesar desktop.

## Coba sendiri

<PlaygroundEmbed demo="edge" title="Demo overscroll" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Tarikan untuk menyegarkan](/id/recipes/pull-to-refresh)
- [Cara preset edge membaca tepi](/id/guide/edge)
