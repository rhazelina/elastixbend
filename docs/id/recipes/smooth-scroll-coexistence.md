---
description: Jalankan elastixbend di samping Lenis tanpa lapisan kompatibilitas atau bounce ganda.
---

# Koeksistensi dengan smooth scroll

Tidak ada adapter Lenis. Library tidak pernah menulis posisi scroll dan tidak pernah
membatalkan event input, jadi library tidak perlu berkoordinasi dengan pihak yang
melakukannya. Yang dibutuhkan library adalah preset yang membaca sumber scroll yang
sama dengan yang dianimasikan Lenis.

## Terverifikasi

`e2e/interop.spec.ts` membuka `playground/interop-lenis.html`, meminta Lenis
scroll ke target, dan memeriksa bahwa `surface` menghasilkan tarikan bukan nol
sementara Lenis masih menganimasikan. Kemudian menunggu idle, mengonfirmasi Lenis
mencapai target, dan memeriksa bahwa band memulihkan transform inline target.

## Pilih preset yang tepat

| Penyiapan | Gunakan | Mengapa |
|---|---|---|
| Lenis meng-scroll dokumen | `surface` | Preset ini membaca posisi scroll, yang diperbarui Lenis setiap frame |
| Lenis meng-scroll elemen yang dibungkus | `surface` pada root yang benar-benar meng-scroll | Wrapper mungkin adalah sumber scroll, bukan `window` |
| Galeri yang tidak dimiliki Lenis | `edge` dengan `scroller: "self"` | Band membaca rentang galeri itu sendiri |
| Band dokumen plus Lenis pada dokumen | Hindari | Keduanya bereaksi terhadap event wheel native yang sama |

`surface` adalah default yang aman ketika Lenis menguasai halaman. Berbeda dengan
`edge`, preset ini tidak perlu mengetahui di mana tepi berada, sehingga posisi
scroll yang dihaluskan tidak dapat bertentangan dengannya.

```ts
import Lenis from "lenis";
import { createBend } from "elastixbend";

const lenis = new Lenis({ duration: 1.1 });

function frame(time: number): void {
  lenis.raf(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const bend = createBend(document.querySelector<HTMLElement>("#stage")!, {
  preset: "surface",
  lagFactor: 0.04,
});
```

Jika galeri terpisah harus menggunakan tarikan karet, ikat galeri itu sendiri.
Registry kepemilikan menjaga band dokumen menjauhi gestur yang dimulai di dalam
galeri tersebut.

```ts
createBend(gallery, {
  preset: "edge",
  axis: "x",
  scroller: "self",
});
```

## Mengapa tidak menggunakan `edge` pada dokumen

`edge` mendengarkan event native `wheel` dan `touch`, yang juga dilihat Lenis.
Keduanya kemudian bertindak atas gestur yang sama: Lenis menganimasikan posisi
scroll sementara `edge` membaca posisi yang bergerak itu dan memutuskan bahwa
posisinya berada di tepi. Hasilnya adalah dua gagasan berbeda tentang di mana
halaman berakhir, sehingga band dapat muncul terlambat, bertahan terlalu lama,
atau memantul dua kali.

Hal ini tidak diperbaiki dengan membatalkan event. C1 melarang `preventDefault`,
dan halaman yang memiliki keputusan scroll. Memilih `surface` atau scroller lokal
menjaga kontrak tersebut tetap utuh.

## Penumpukan transform

Jika Lenis berjalan dalam mode wrapper dan konten, Lenis menerapkan transform
sendiri pada konten. Jangan letakkan target band di dalam konten yang
ditransform tersebut dengan renderer bawaan. Kedua transform tidak akan
terbentuk bersama, dan target menjadi containing block untuk keturunan fixed
apa pun.

Gunakan `render: "cssVar"` dalam kasus tersebut dan terapkan `--bend-pull` pada
wrapper yang tidak ditransform oleh Lenis:

```ts
createBend(stage, { preset: "surface", render: "cssVar" });
```

```css
.stage {
  transform: translate3d(0, var(--bend-pull, 0px), 0);
}
```

## Coba sendiri

<PlaygroundEmbed demo="interop-lenis" title="Demo koeksistensi dengan Lenis" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Preset surface](/id/guide/surface)
- [Kontainer scroll](/id/guide/scrolling-containers)
- [Keterbatasan](/id/guide/limitations#smooth-scroll-libraries)
