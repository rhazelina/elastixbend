---
pageClass: how-to
description: Buat konten tertinggal di belakang kecepatan scroll lalu mengejarnya, terlepas dari metode input.
---

# Buat konten condong tertinggal di belakang scroll

Gunakan `surface` ketika efeknya harus mengikuti scrolling itu sendiri, bukan perangkat yang
menghasilkannya.

## Tujuan

Halaman yang kontennya sedikit tertinggal searah perjalanan, lalu kembali diam saat
scrolling berhenti.

## Langkah

1. Pilih elemen yang harus condong.

   ```html
   <main id="stage">...</main>
   ```

2. Buat bend `surface` dengan lag dalam satuan detik.

   ```ts
   import { createBend } from "elastixbend";

   const bend = createBend(document.querySelector<HTMLElement>("#stage")!, {
     preset: "surface",
     lagFactor: 0.04,
   });
   ```

3. Pertahankan instans selama masa pakai view, lalu destroy.

   ```ts
   bend.destroy();
   ```

## Hasil

Targetnya adalah `-velocity × lagFactor`, yang di-clamp ke `max`. `lagFactor` bernilai `0.04`
terbaca sebagai lag kira-kira 40 ms. Setelah 240 ms tanpa event scroll, pegas
mengembalikan tarikan karet ke nol.

Karena preset membaca posisi scroll, wheel, touch, keyboard, scrollbar, dan
scroll programatik semuanya menghasilkan condongan yang sama.

## Catatan

Lompatan scroll yang lebih besar dari ambang anchor internal diperlakukan sebagai
navigasi, sehingga mengklik anchor dalam halaman tidak membuat konten terlempar. Juga tidak ada
tarikan tepi dalam preset ini. Jika Anda menginginkan perlawanan di tepi dokumen,
gunakan [`edge`](/id/how-to/rubber-band-at-the-edge).

## Coba sendiri

<PlaygroundEmbed demo="surface" title="Demo surface" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Sesuaikan bobot dan kurva](/id/how-to/tune-the-feel)
- [Baca bagaimana target dipilih](/id/guide/how-it-works)
- [Gunakan binding React](/id/how-to/react-without-re-renders)
