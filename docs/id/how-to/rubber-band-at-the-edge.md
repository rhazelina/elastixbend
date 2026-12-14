---
pageClass: how-to
description: Tambahkan tarikan karet di bagian atas dan bawah halaman tanpa mengambil alih scrolling.
---

# Tambahkan tarikan karet di tepi halaman

Gunakan `edge` ketika Anda menginginkan tarikan yang familiar melewati awal atau
akhir dokumen, dengan scrolling native dibiarkan sepenuhnya sendiri.

## Tujuan

Halaman yang melakukan scroll secara normal, tetapi memberi perlawanan ketika wheel atau jari mendorong melewati
piksel terakhir.

## Langkah

1. Instal paketnya.

   ```bash
   npm install elastixbend
   ```

2. Bungkus konten yang ingin Anda pindahkan dalam sebuah elemen.

   ```html
   <main id="stage">
     <p>Top of the page</p>
     <!-- content -->
   </main>
   ```

3. Buat bend pada elemen itu.

   ```ts
   import { createBend } from "elastixbend";

   const bend = createBend(document.querySelector<HTMLElement>("#stage")!, {
     preset: "edge",
   });
   ```

4. Destroy ketika view hilang.

   ```ts
   bend.destroy();
   ```

## Hasil

`#stage` menerima `translate3d` saat Anda menarik melewati salah satu tepi. Tarikan ini tumbuh
mengikuti seluruh gestur, bukan setiap event, sebuah pegas mengejar target
pada substep tetap, dan tarikan karet kembali memegas saat gestur berhenti.

Halaman mempertahankan posisi scroll-nya sendiri. Setiap listener input adalah listener pasif, dan
tidak ada yang memanggil `preventDefault`.

## Catatan

Hanya wheel dan touch yang menggerakkan `edge`. Keyboard scrolling, menyeret scrollbar, dan
scrolling programatik melepaskan tarikan karet alih-alih menariknya. Jika Anda membutuhkan input-input itu
untuk juga menghasilkan displacement, gunakan
[`surface`](/id/how-to/lean-behind-scroll).

## Coba sendiri

<PlaygroundEmbed demo="edge" title="Demo edge" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Sesuaikan bobot dan kurva](/id/how-to/tune-the-feel)
- [Gunakan axis horizontal](/id/how-to/horizontal-scroll)
- [Buka playground edge](https://elastixbend.vercel.app/) atau jalankan `npm run dev` secara lokal
