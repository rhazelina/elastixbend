---
description: Tambahkan tepi elastis ke galeri horizontal tanpa mengubah lebar scroll-nya.
---

# Galeri horizontal elastis

Galeri yang scroll secara native dan meregang ketika pengguna mencapai salah satu
ujung. Band berada pada galeri itu sendiri, sehingga tidak melawan band vertikal
halaman.

## Kode

```html
<div class="gallery" id="gallery">
  <div class="track">
    <article>01</article>
    <article>02</article>
    <article>03</article>
    <article>04</article>
  </div>
</div>
```

```css
.gallery {
  display: flex;
  width: min(46rem, 88vw);
  overflow-x: auto;
  overscroll-behavior-x: contain;
}

.track {
  display: flex;
  width: max-content;
}

.track article {
  width: 22rem;
  flex: none;
}
```

```ts
import { createBend } from "elastixbend";

const gallery = document.querySelector<HTMLElement>("#gallery")!;

createBend(gallery, {
  preset: "edge",
  axis: "x",
  scroller: "self",
  resistance: { wheel: 4, touch: 2.5 },
});
```

## Mengapa targetnya galeri

Renderer transform menulis ke elemen yang Anda teruskan. Meneruskan galeri berarti
viewport bergerak dan `scrollWidth` galeri tetap tidak berubah. Meneruskan track akan
menambahkan jarak tarikan ke `scrollWidth`, menggerakkan tepi ujung sementara
gestur masih berjalan.

`overscroll-behavior-x: contain` menghentikan browser mengaitkan gestur ke
halaman. Kepemilikan terpisah: band tingkat dokumen mengabaikan gestur yang
dimulai di dalam galeri ini, bahkan ketika galeri berada di tepi.

## Coba sendiri

<PlaygroundEmbed demo="nested" title="Demo galeri bersarang" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Kontainer scroll](/id/guide/scrolling-containers)
- [Gunakan sumbu horizontal](/id/how-to/horizontal-scroll)
