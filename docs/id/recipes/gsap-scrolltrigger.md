---
description: Jalankan animasi ScrollTrigger yang di-scrub di samping band surface pada scroll yang sama.
---

# GSAP ScrollTrigger

ScrollTrigger membaca posisi scroll dan menganimasikan elemen. `surface` juga
membaca posisi scroll, jadi keduanya dapat berbagi halaman. Jaga tulisan mereka
terpisah: GSAP menganimasikan konten, dan band menulis variabel CSS pada wrapper.

## Kode

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createBend } from "elastixbend";

gsap.registerPlugin(ScrollTrigger);

const stage = document.querySelector<HTMLElement>("#stage")!;
const panel = document.querySelector<HTMLElement>("#panel")!;

createBend(stage, {
  preset: "surface",
  render: "cssVar",
});

gsap.to(panel, {
  rotation: 180,
  opacity: 1,
  scrollTrigger: {
    trigger: panel,
    start: "top 85%",
    end: "top 25%",
    scrub: true,
  },
});
ScrollTrigger.refresh();
```

```css
.stage {
  transform: translate3d(0, var(--bend-pull, 0px), 0);
}
```

Jika GSAP menganimasikan elemen yang sama yang membawa band, gunakan `cssVar` di
sana juga dan gabungkan kedua nilai dalam satu `transform` CSS. Dengan renderer
bawaan, library akan mengambil alih `transform` dan GSAP akan melawannya setiap
frame.

## Terverifikasi

`e2e/interop.spec.ts` membuka `playground/interop-gsap.html`, scroll dalam
langkah kecil sehingga kecepatan scroll merupakan gestur daripada lompatan anchor,
lalu memeriksa bahwa transform ScrollTrigger berubah dan bahwa transform stage
berasal dari `--bend-pull`.

## Coba sendiri

<PlaygroundEmbed demo="interop-gsap" title="Demo GSAP ScrollTrigger" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Preset surface](/id/guide/surface)
- [Koeksistensi dengan smooth scroll](/id/recipes/smooth-scroll-coexistence)
