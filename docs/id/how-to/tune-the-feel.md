---
pageClass: how-to
description: Sesuaikan resistance, curve, pegas, dan batas untuk wheel dan touch secara terpisah.
---

# Sesuaikan bobot dan kurva

Resistance, curve, pegas, dan batas adalah empat pengatur yang mengubah rasa tanpa
mengubah perilaku.

## Tujuan

Tarikan karet yang lebih berat pada wheel daripada pada jari, dan yang tidak pernah terjepit
pada batas atasnya pada drag yang panjang.

## Langkah

1. Tetapkan resistance untuk setiap kelas input.

   ```ts
   createBend(el, {
     resistance: { wheel: 5, touch: 3 },
   });
   ```

   Nilai default berasal dari menyetarakan satu takikan wheel dengan perjalanan jari yang lebih pendek:
   `100 / 5 = 20` dan `60 / 3 = 20`. Satu angka berlaku untuk kedua kelas, sehingga
   `resistance: 4` berarti wheel dan touch sama-sama menggunakan 4. Objek parsial mempertahankan
   nilai default lainnya.

2. Pilih ikut kurva saturasi jika tarikan panjang terasa terjepit.

   ```ts
   createBend(el, { curve: "ease" });
   ```

   Bentuknya adalah `limit × (1 - exp(-|d| / limit))`. Bentuk ini dimulai dengan kemiringan yang sama
   seperti `linear`, sehingga tarikan pendek hampir tidak berubah, dan gestur yang panjang mendekati
   batas alih-alih menghantamnya.

3. Sesuaikan pegas dan batas atas secara bersamaan.

   ```ts
   createBend(el, {
     spring: { stiffness: 200, damping: 25, mass: 1 },
     max: { px: 120, ratio: 0.18 },
   });
   ```

   Rasio damping default adalah sekitar 0.88, sedikit underdamped. `max` adalah
   nilai yang lebih kecil antara batas piksel absolut dan rasio viewport.

## Hasil

Wheel dan touch menghasilkan displacement yang sebanding untuk usaha yang sebanding. Perangkat yang kasar
dan perangkat yang presisi kembali diam di tempat yang sama, karena resistance berlaku untuk
jarak gestur kumulatif dan pegas berjalan pada substep tetap.

## Catatan

`curve: "ease"` mengubah rasa dan belum pernah disesuaikan pada perangkat fisik. Nilai
default tetap `"linear"`. Opsi dibaca sekali saat pembuatan, sehingga mengubahnya
berarti menghancurkan dan membuat ulang instans.

## Coba sendiri

<PlaygroundEmbed demo="edge" title="Demo penyesuaian edge" />

Ubah slider, lalu ulangi gesturnya. Kode di atas menggunakan opsi yang sama.

## Selanjutnya

- [Baca referensi opsi lengkap](/id/reference/options)
- [Lihat tabel penyesuaian](/id/guide/tuning)
