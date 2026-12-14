---
pageClass: how-to
description: Buat kartu yang mengikuti pointer dan kembali memegas, sambil mempertahankan kontrak scroll tetap utuh.
---

# Buat kartu mengikuti pointer

Gunakan `drag` untuk elemen yang memulai dan mengakhiri gestur di dalam batasnya sendiri.
Ini satu-satunya preset yang menahan gestur, dan itu dilakukannya melalui CSS yang Anda
tulis, bukan melalui pembatalan di sisi library.

## Tujuan

Kartu yang mengikuti mouse, jari, atau pen secara 1:1 dan kembali memegas saat dilepas.

## Langkah

1. Beri elemen deklarasi CSS yang menyerahkan gestur sentuh kepada Anda.

   ```css
   .card {
     touch-action: none;
   }
   ```

   Tanpa baris ini browser mengklaim drag sentuh untuk scrolling, event pointer
   berhenti datang, dan drag berfungsi di desktop tetapi mati di ponsel. Dengan
   `debug: true`, deklarasi yang hilang dilaporkan saat pembuatan.

2. Buat bend pada kartu.

   ```html
   <div class="card" id="card">Drag me</div>
   ```

   ```ts
   import { createBend } from "elastixbend";

   const bend = createBend(document.querySelector<HTMLElement>("#card")!, {
     preset: "drag",
   });
   ```

3. Tetapkan batas atas berdasarkan ukuran kartu itu sendiri ketika nilai default terasa terlalu kecil.

   ```ts
   createBend(card, { preset: "drag", dragMaxRatio: 0.3 });
   ```

## Coba sendiri

<BendDemo />

<PlaygroundEmbed demo="drag" title="Playground drag" />

## Hasil

Kartu mengikuti pointer secara 1:1, di-clamp ke `dragMaxRatio × card size` dan
`max` yang biasa. Saat dilepas, pegas mengambil alih dengan kecepatan tarikan karet itu sendiri, sehingga
sentakan tetap bergerak sebelum ia berbalik arah.

Library tidak pernah memanggil `preventDefault` dan secara default tidak menulis `touch-action`.
Gestur diserahkan oleh stylesheet Anda pada satu elemen kecil, bukan oleh
paket pada seluruh halaman. Teruskan `autoTouchAction: true` jika Anda menginginkan
instans menangani deklarasi tunggal itu sebagai gantinya.

## Catatan

Selama jari berada pada kartu, halaman tidak melakukan scroll di bawahnya. Di tempat lain,
scrolling tidak berubah. Pointer yang dimulai pada link, tombol, input, atau
`contenteditable` diabaikan, begitu juga klik kanan.

## Selanjutnya

- [Baca mengapa CSS adalah tanggung jawab Anda](/id/guide/drag)
- [Pertahankan scrolling native dengan `edge`](/id/how-to/rubber-band-at-the-edge)
