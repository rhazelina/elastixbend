---
description: Sesuaikan resistance, kurva, pegas, dan batas tarikan untuk mengatur rasa tarikan karet.
---

# Penyetelan

Setiap opsi dibaca **sekali**, saat instance dibuat. Tidak ada
`setOptions`. Untuk mengubah rasanya, hancurkan instance dan buat yang baru,
hal ini menjaga runtime bebas dari rekonsiliasi dan membuat biaya
perubahan terlihat.

## Nilai default

| Opsi | Default | Satuan |
|---|---|---|
| `preset` | `"edge"` | |
| `axis` | `"y"` | |
| `resistance` | `{ wheel: 5, touch: 3 }` | pembagi |
| `curve` | `"linear"` | |
| `max` | `{ px: 120, ratio: 0.18 }` | px / fraksi viewport |
| `spring` | `{ stiffness: 200, damping: 25, mass: 1 }` | s⁻², s⁻¹, tanpa satuan |
| `render` | `"transform"` | |
| `lagFactor` | `0.04` | detik |
| `releaseDelay` | `140` | ms |
| `respectReducedMotion` | `true` | |
| `debug` | `false` | |

## Hambatan

Hambatan adalah **pembagi** yang diterapkan pada jarak gestur kumulatif, jadi
angka yang lebih tinggi berarti tarikan karet yang lebih berat.

```ts
createBend(el, { resistance: 4 });              // wheel and touch both 4
createBend(el, { resistance: { touch: 6 } });   // wheel keeps 5
```

Wheel dan touch memiliki nilai default yang berbeda (`5` dan `3`) karena satu
takik wheel dan satu usapan jari mencakup jarak yang sangat berbeda per satuan
usaha. Objek hanya menimpa kunci yang disebutkan.

Beralih kelas input di tengah gestur akan memulai gestur baru alih-alih memakai
ulang jumlah yang sedang berjalan.

## Kurva

`curve: "linear"` membagi dengan hambatan lalu berhenti di situ.

`curve: "ease"` membagi, lalu menjenuh menuju batas tarikan:

```
limit × (1 − exp(−|d| / limit))
```

Kurva ini dimulai dengan kemiringan yang sama seperti `linear`, jadi tarikan
pendek terasa tidak berubah, sementara gestur panjang mendekati batas
alih-alih menempel padanya. Hambatan tetap menentukan kemiringannya, jadi
kedua kurva tetap bisa disetel dengan angka yang sama.

```ts
createBend(el, { curve: "ease" });
```

## Tarikan maksimum

`max` adalah yang lebih kecil antara plafon piksel absolut dan rasio viewport,
jadi ponsel tidak mendapat tarikan sebesar desktop.

```ts
createBend(el, { max: { px: 160, ratio: 0.22 } });
```

| Opsi | Arti |
|---|---|
| `px` | Plafon keras dalam piksel CSS |
| `ratio` | Plafon sebagai fraksi viewport |

## Pegas

```ts
createBend(el, {
  spring: { stiffness: 200, damping: 25, mass: 1 },
});
```

- **`stiffness`**: gaya pemulih. Semakin tinggi, semakin cepat memantul kembali.
- **`damping`**: kehilangan energi. Redaman kritis adalah
  `2 × sqrt(stiffness × mass)`.
- **`mass`**: inersia. Semakin tinggi terasa semakin berat.

Rasio defaultnya adalah `25 / (2 × sqrt(200)) ≈ 0.88`, jadi tarikan karet
sedikit kurang teredam dan kembali diam dengan overshoot kecil. Gunakan
[`dampingRatio`](/id/reference/utilities) untuk memeriksa konfigurasi:

```ts
import { dampingRatio } from "elastixbend";

dampingRatio({ stiffness: 200, damping: 25 }); // 0.884…
```

Rasio di bawah `1` akan overshoot; pada `1` ia berhenti tepat pada sasaran;
di atas `1` terasa lamban.

## Resep

| Tujuan | Pengaturan |
|---|---|
| Tarikan karet yang lebih berat | `resistance: 8`, `spring: { stiffness: 160, damping: 28 }` |
| Lebih ringan, lebih cepat | `resistance: 3`, `spring: { stiffness: 320, damping: 30 }` |
| Tarikan panjang yang tidak pernah menempel | `curve: "ease"`, `max: { px: 200, ratio: 0.25 }` |
| Lag lebih besar pada `surface` | `lagFactor: 0.08` |
| Tanpa overshoot | `spring: { stiffness: 200, damping: 28.3, mass: 1 }` |

## Gerakan yang dikurangi

`respectReducedMotion: true` (default) membuat efeknya inert saat pengguna
lebih memilih gerakan yang dikurangi. Mengaturnya ke `false` berarti memilih
keluar, dan Anda harus memiliki alasan khusus untuk itu.

## Debug

`debug: true` mencatat pelanggaran kontrak satu kali, elemen yang sudah
memiliki transform, atau turunan `position: fixed` yang akan bergerak bersama
tarikan karet.

```ts
createBend(el, { debug: true });
```

Ia hanya mencatat; ia tidak mengubah perilaku.
