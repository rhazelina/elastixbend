---
pageClass: how-to
description: Terapkan elastixbend pada dokumen yang melakukan scroll horizontal dengan axis x.
---

# Gunakan axis horizontal

Setiap preset mengikuti `axis`. Nilai defaultnya adalah `"y"`, sehingga halaman horizontal memerlukan
opsi yang ditetapkan secara eksplisit.

## Tujuan

Tarikan karet di tepi kiri dan kanan dokumen yang melakukan scroll menyamping.

## Langkah

1. Buat dokumen itu sendiri lebih lebar daripada viewport.

   ```html
   <main class="rail" id="stage">
     <section>First panel</section>
     <section>Second panel</section>
     <section>Last panel</section>
   </main>
   ```

   ```css
   .rail {
     display: flex;
     width: max-content;
   }
   ```

2. Sertakan axis saat membuat instans.

   ```ts
   import { createBend } from "elastixbend";

   const bend = createBend(document.querySelector<HTMLElement>("#stage")!, {
     preset: "edge",
     axis: "x",
   });
   ```

3. Pada mouse desktop dengan wheel vertikal, tahan `Shift` saat melakukan scroll, gunakan
   gestur horizontal trackpad, atau seret scrollbar bawah.

## Hasil

Geometri mengukur `scrollWidth - clientWidth` dan membaca `scrollX`. Input wheel
menggunakan `deltaX`, touch menggunakan `clientX`, dan renderer menulis
`translate3d(<pull>px, 0, 0)`. Sisi tepi disebut `start` dan `end`, sehingga
tarikan horizontal tidak dinamai berdasarkan tepi yang tidak dimilikinya.

## Catatan

Elemen yang lebar di dalam `div` yang melakukan scroll vertikal tidak akan menggerakkan efek ini.
Rentang scroll harus milik dokumen, karena itulah yang diukur geometri.
Menempatkan scroll view di dalam scroll view lain pada axis yang sama juga merupakan
antarmuka yang buruk terlepas dari library ini.

## Coba sendiri

<PlaygroundEmbed demo="edge-x" title="Demo edge horizontal" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Bekerja dengan scroller bersarang](/id/guide/how-it-works)
- [Sesuaikan bobot dan kurva](/id/how-to/tune-the-feel)
