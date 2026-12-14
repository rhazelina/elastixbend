---
description: Penjelasan tentang displacement, delapan invariant, dan state machine yang menjadi aturan inti elastixbend.
---

# Cara kerjanya

## Displacement, bukan scrolling

Kontainer scroll melakukan scroll persis seperti tanpa library. Di atas
itu, satu elemen menerima offset kecil, berupa `translate3d` pada renderer default,
selagi gestur aktif atau pegas sedang memantul kembali. Ini adalah
dokumen secara default, atau target itu sendiri dengan `scroller: "self"`.

Offset selalu terbatas. Offset tidak dapat terakumulasi menjadi posisi scroll
kedua, dan tidak dapat menggerakkan halaman di bawah pointer.

## Delapan invariant

Ini bukan default yang dapat Anda setel. Kode yang melanggar salah satunya adalah bug, dan
suite end-to-end (`e2e/contract.spec.ts`) ada untuk menjaga dua yang pertama tetap jujur.

| # | Batasan |
|---|---|
| C1 | Jangan pernah memanggil `preventDefault` pada `wheel`, `touchstart`, `touchmove`, `touchend`, atau `pointerdown`. Setiap listener input adalah listener pasif yang terdaftar dengan `{ passive: true }`. |
| C2 | Jangan pernah menulis posisi scroll. Tidak ada penugasan `scrollTo`, `scrollBy`, `scrollIntoView`, `scrollTop`, atau `scrollLeft`. |
| C3 | Jangan pernah mengatur `touch-action` atau `overscroll-behavior` secara default. `autoTouchAction: true` yang eksplisit dapat mengatur dan memulihkan `touch-action: none` pada target; `overscroll-behavior` selalu milik halaman. |
| C4 | Jangan pernah menganggap library ini adalah satu-satunya efek scroll di halaman. Library smooth-scroll dapat berjalan berdampingan dengannya. |
| C5 | Tanpa dependensi runtime. React adalah peer opsional, hanya untuk `elastixbend/react`. |
| C6 | Tidak ada pembacaan layout di dalam frame tick. Layout diukur saat resize, tidak pernah dilakukan polling. |
| C7 | Loop animasi harus berhenti. Saat tidak ada yang beranimasi, tidak ada `requestAnimationFrame` yang tertunda. |
| C8 | `prefers-reduced-motion: reduce` membuat efek menjadi inert, bukan lebih lambat. |

## Mengapa rasanya tidak bergantung pada input

Dua keputusan melakukan sebagian besar pekerjaan:

1. **Hambatan diterapkan pada jarak gestur kumulatif**, tidak pernah pada satu
   event saja. Satu tick roda mouse 240 px dan dua puluh empat gerakan sentuh 10 px menghasilkan
   target yang sama.
2. **Pegas berintegrasi pada substep tetap 1/240 s.** Gerakan yang dirender berasal
   dari integrator, bukan dari tempo event atau refresh rate, sehingga
   tampilan 144 Hz dan tampilan 60 Hz kembali diam secara identik.

Layout dibaca saat instance dibuat dan diukur ulang saat resize melalui
observer. Tidak ada frame tick yang mengukur dokumen.

## State machine

```
        gesture at edge / scroll velocity
idle ─────────────────────────────────────▶ pull
  ▲                                          │
  │                                          │ release / quiet period
  │        settled                           ▼
  └──────────────────────────────────── spring ◀── settle()
```

- **`idle`**: tidak ada pekerjaan yang dijadwalkan. Loop rAF tidak berjalan.
- **`pulling`**: preset menulis displacement pada setiap frame.
- **`settling`**: integrator bergerak menuju target, biasanya nol.

Loop dijadwalkan sesuai permintaan dan dibatalkan pada frame saat loop menjadi idle (C7).
`bend.state.phase` menyediakan state saat ini.

## Gerakan berkurang

Dengan `prefers-reduced-motion: reduce` dan `respectReducedMotion: true` (default),
instance inert dengan bentuk yang sama: state tetap `idle`, tidak ada
listener yang dipasang, dan DOM tidak disentuh.

Pegas yang lebih lambat tetap merupakan gerakan, sehingga efek dinonaktifkan alih-alih
diredam. Preferensi ini dipantau, sehingga mengubahnya di OS Anda langsung berlaku.
Instance menukar internalnya sambil mempertahankan langganan Anda dan state
paused-nya.

## Apa yang sengaja tidak dilakukannya

- Smooth scrolling atau membajak scroll, dalam bentuk apa pun.
- Adapter Lenis atau lapisan kompatibilitas library scroll apa pun. Lihat
  [Koeksistensi dengan smooth-scroll](/id/recipes/smooth-scroll-coexistence).
- Preset kustom dari luar paket.
- `setOptions` atau pembaruan opsi reaktif. Hancurkan dan buat ulang instance.
- Server rendering dari efek itu sendiri. Mengimpor aman untuk SSR, dan memanggil
  `createBend` tanpa DOM mengembalikan instance inert yang tidak memasang listener
  dan tidak menulis apa pun.
- CommonJS, IE, atau browser sebelum 2020.

Preset `drag` didukung. Preset ini menahan gestur pointer melalui CSS yang
dideklarasikan halaman, bukan melalui `preventDefault`. Lihat [panduan drag](/id/guide/drag).
