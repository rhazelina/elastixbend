---
description: Cara preset drag membuat elemen mengikuti pointer 1:1 lalu memantul kembali saat dilepas.
---

# Preset drag

`preset: "drag"` membuat elemen mengikuti pointer di dalamnya dan memantul kembali
saat dilepas. Mouse, sentuh, dan pen semuanya melalui jalur yang sama: preset mendengarkan
`pointerdown`, `pointermove`, dan `pointerup` pada target.

```ts
createBend(el, { preset: "drag" });
```

```css
.card {
  touch-action: none;
}
```

Baris CSS tersebut tidak opsional. Itu juga satu-satunya baris yang diminta preset ini untuk Anda
tulis sendiri. Lihat "Mengapa CSS adalah tanggung jawab Anda" di bawah.

## Yang dilakukannya

- Displacement mengikuti pointer **1:1**. Dua ratus piksel perjalanan adalah dua
  ratus piksel band.
- Band di-clamp ke sebagian dari ukuran target itu sendiri (`dragMaxRatio`,
  default `0.22`), sehingga strip pendek tidak dapat ditarik sejauh satu halaman.
- Saat dilepas, pegas mengambil alih, membawa kecepatan band itu sendiri, sehingga
  flick terus bergerak sebelum berbalik arah.
- Drag yang dimulai pada link, tombol, input, atau `contenteditable` diabaikan,
  karena pointer tersebut milik sebuah klik.
- Klik kanan pada mouse tidak memulai drag.

Pointer ditangkap selama gestur, sehingga bergerak di luar elemen
tidak menjatuhkannya. Penangkapan (capture) bukanlah pembatalan: penangkapan mempertahankan gestur alih-alih
mengambilnya dari halaman.

## Mengapa CSS adalah tanggung jawab Anda

Semua hal lain dalam library ini dibangun di sekitar satu aturan: jangan pernah mengambil gestur
dari halaman. Dua batasan membuat hal itu eksplisit.

| Batasan | Yang dilarangnya |
|---|---|
| C1 | Memanggil `preventDefault` pada event input |
| C3 | Mengatur `touch-action` atau `overscroll-behavior` secara default. `autoTouchAction: true` dapat mengatur dan memulihkan `touch-action: none` pada target |

Drag membutuhkan salah satu dari dua hal itu agar dapat berfungsi sama sekali pada layar sentuh; tidak ada pilihan
ketiga. Secara default pilihan tersebut berpindah ke CSS Anda, di mana Anda dapat melepaskan scrolling
pada satu area kecil alih-alih seluruh halaman. Library membaca deklarasi
tersebut dan tidak menulisnya. Meneruskan `autoTouchAction: true` menyerahkan satu deklarasi
itu kepada instance selama masa hidupnya.

Dengan `debug: true`, `touch-action` yang hilang atau salah dilaporkan saat pembuatan:

```
[elastixbend] div.card: `preset: "drag"` with `touch-action: auto`.
Touch drags will be taken by the browser. Set `touch-action: none` in CSS or
pass `autoTouchAction: true`.
```

## Yang Anda hilangkan

Selagi jari berada pada target, halaman tidak melakukan scroll di bawahnya. Itu
adalah trade-off-nya, dan itu terbatas pada elemen tersebut. Di luar elemen, halaman melakukan scroll
persis seperti sebelumnya, dan tidak ada hal lain di halaman yang berubah.

Jika Anda menginginkan tarikan karet yang tidak pernah mengklaim gestur sama sekali, gunakan `edge` atau
`surface` sebagai gantinya. Keduanya tidak membutuhkan CSS apa pun.

## Opsi

| Opsi | Default | Catatan |
|---|---|---|
| `dragMaxRatio` | `0.22` | Batas atas sebagai pecahan dari tinggi target (atau lebar pada `axis: "x"`) |
| `max` | `{ px: 120, ratio: 0.18 }` | Tetap berlaku; batas atas yang lebih kecil yang menang |
| `spring` | `{ stiffness: 200, damping: 25, mass: 1 }` | Rasa saat pelepasan |
| `autoTouchAction` | `false` | Mengatur dan memulihkan `touch-action: none` pada target |

## Catatan penting

- Drag bukanlah scroll. `drag` membaca delta pointer alih-alih posisi
  dokumen, sehingga berfungsi pada elemen yang tidak pernah melakukan scroll.
- Elemen host menjadi containing block jika Anda menggunakan renderer `transform`,
  sama seperti preset lain. Lihat `render: "cssVar"`.
- Target drag bersarang tidak direkonsiliasi. Dua instance pada elemen bersarang akan
  sama-sama bereaksi terhadap pointer yang sama.
