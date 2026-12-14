---
pageClass: how-to
description: Pasang pill elastis transien yang mencerminkan posisi scroll di samping native scrollbar, tanpa menggantikannya.
status: new
---

# Tampilkan cue scroll di samping scrollbar

Pakai scroll indicator saat pembaca perlu merasakan posisinya di halaman
panjang, tanpa kehilangan native scrollbar yang sudah mereka kenal. Situs ini
menjalankannya — gulir dan perhatikan pill di tepi kanan.

## Tujuan

Pill yang muncul selama scrolling, meregang mengikuti kecepatan Anda, lalu
memudar saat berhenti. Ia tidak pernah menulis posisi scroll dan tidak pernah
menyembunyikan native scrollbar.

## Langkah

1. Pasang untuk dokumen. Satu panggilan, tidak ada elemen untuk dipilih.

   ```ts
   import { attachScrollIndicator } from "elastixbend/scroll-indicator";

   const indicator = attachScrollIndicator({ idleFadeMs: 900 });
   ```

2. Untuk scroller lokal, berikan elemennya. Berikan juga bend Anda jika pill
   harus meregang ke luar saat band menarik di tepinya.

   ```ts
   const cue = attachScrollIndicator({ scroller: gallery, axis: "x", bend });
   ```

3. Warnai dari stylesheet Anda, jangan fork style.

   ```css
   :root {
     --bend-scrollbar-track: rgba(23, 21, 15, 0.16);
     --bend-scrollbar-thumb: rgba(23, 21, 15, 0.55);
     --bend-scrollbar-dot: #f4f1ea;
   }
   ```

4. Hancurkan bersama view yang memilikinya.

   ```ts
   cue.destroy();
   ```

## Hasil

Panjang thumb adalah proporsi konten yang terlihat dan pusatnya mengikuti
progres scroll. Kecepatan membuat thumb meregang mengitari pusat itu dan
membuat lingkaran tertinggal di dalamnya; keduanya settle pada pegas lalu
frame loop tidur. Setelah `idleFadeMs` tanpa aktivitas pill memudar — ia
adalah cue, bukan scrollbar permanen kedua.

## Catatan

Pill tidak menangkap input: `pointer-events: none`, tanpa fokus, tanpa
handler, dan ia `aria-hidden`. Native scrollbar tetap satu-satunya kontrol,
termasuk untuk teknologi bantu. Ia juga tidak pernah menulis posisi scroll —
jika thumb Anda harus bisa di-drag, kontrol itu milik Anda untuk dibangun di
atas kernel metrik yang diekspor. Lihat [referensi](/id/reference/scroll-indicator).

## Coba

<PlaygroundEmbed demo="scroll-indicator" title="Demo scroll indicator" />

Gulir halaman demo dengan cepat, lalu berhenti. Kode di atas memakai opsi yang
sama.

## Berikutnya

- [Referensi scroll indicator](/id/reference/scroll-indicator)
- [Miring di belakang scroll](/id/how-to/lean-behind-scroll)
- [Tarikan karet di tepi halaman](/id/how-to/rubber-band-at-the-edge)
