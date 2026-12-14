---
description: Biarkan Framer Motion menguasai transform sementara band menulis variabel CSS.
---

# Framer Motion

Kedua library dapat menganimasikan kartu yang sama selama keduanya tidak menulis
properti yang sama. Berikan transform kepada Framer Motion dan biarkan band
menulis `--bend-pull` sebagai gantinya.

## Kode

```ts
import { animate } from "framer-motion";
import { createBend } from "elastixbend";

const card = document.querySelector<HTMLElement>("#card")!;
const child = document.querySelector<HTMLElement>("#child")!;

createBend(card, {
  preset: "drag",
  autoTouchAction: true,
  render: "cssVar",
});

animate(child, { y: 32, opacity: 1 }, { duration: 0.4 });
```

```css
.card {
  touch-action: none;
  transform: translate3d(0, var(--bend-pull, 0px), 0);
}
```

`render: "cssVar"` hanya menulis `--bend-pull` pada kartu. Aturan CSS mengubahnya
menjadi transform, dan Framer Motion menganimasikan elemen berbeda dengan
transform sendiri. Keduanya tidak saling menimpa.

## Terverifikasi

`e2e/interop.spec.ts` membuka `playground/interop-framer.html`, menunggu animasi
Framer mencapai offset akhirnya, lalu menyeret kartu. Tes memeriksa bahwa
transform anak berubah, bahwa kartu tidak memiliki transform inline dari library,
dan bahwa `--bend-pull` membawa tarikan yang sedang berlangsung.

## Kapan menggunakan renderer bawaan

Jika Framer Motion tidak menyentuh target atau leluhur target mana pun, renderer
`transform` bawaan tidak masalah dan menghemat satu aturan CSS. Gunakan `cssVar`
ketika library animasi lain menulis `transform` pada elemen yang sama atau pada
salah satu leluhurnya.

## Coba sendiri

<PlaygroundEmbed demo="interop-framer" title="Demo Framer Motion" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Renderer variabel CSS](/id/reference/renderers)
- [Kartu pegas](/id/recipes/spring-card)
