---
description: Penjelasan dua renderer elastixbend, transform dan cssVar, termasuk kapan menggunakan masing-masing.
---

# Renderer

Renderer menentukan bagaimana tarikan yang dihitung mencapai DOM. Fisikanya
identik pada keduanya.

| | `transform` (default) | `cssVar` |
|---|---|---|
| Menulis | `translate3d(...)` dan `will-change` | `--bend-pull: <px>` |
| Berpadu dengan transform yang sudah ada | Tidak, transform itu digantikan | Ya |
| Membuat containing block | Ya | Tidak |
| Memerlukan CSS dari Anda | Tidak | Ya |
| Dipulihkan pada `destroy()` | Ya | Ya, termasuk nilai dari consumer |

## `transform`

```ts
createBend(el, { render: "transform" });
```

Menulis `translate3d(0, <pull>px, 0)` pada sumbu Y (`<pull>px, 0, 0` pada X) dan
menetapkan `will-change: transform` saat bergerak.

Dua konsekuensi itu nyata, dan `debug: true` menampilkan keduanya:

1. **Mengambil alih `transform`.** Transform lain apa pun pada elemen digantikan
   selama efek berjalan dan dipulihkan saat efek berhenti.
2. **Elemen yang ditransformasi menjadi containing block.** Keturunan `position: fixed`
   apa pun bergerak bersama tarikan karet alih-alih tetap terpasang pada viewport.

Jika salah satu tidak dapat diterima, gunakan `cssVar`.

## `cssVar`

```ts
createBend(el, { render: "cssVar" });
```

```css
.stage {
  transform: translate3d(0, var(--bend-pull, 0px), 0);
}
```

Renderer hanya menulis `--bend-pull` pada target. Anda yang menentukan di mana nilai itu
diterapkan, sehingga ia berpadu dengan transform apa pun yang sudah digunakan halaman dan tidak
membuat containing block.

Nilai `--bend-pull` yang Anda tetapkan sendiri dipertahankan melewati `destroy()`.

## Memilih

Gunakan `transform` ketika target adalah wrapper khusus dan tidak ada hal lain yang
mentransformasi target itu. Gunakan `cssVar` ketika:

- target sudah memiliki transform,
- child dengan posisi fixed harus tetap terpasang,
- atau tarikan perlu memberi makan lebih dari satu properti.

## Gerakan berkurang

Tidak ada renderer yang berjalan ketika efek bersifat inert di bawah reduced motion. DOM
sama sekali tidak disentuh, sehingga konsumen `cssVar` kembali ke nilai default `var()` mereka.
