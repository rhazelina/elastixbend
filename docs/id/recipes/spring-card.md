---
description: Buat kartu mengikuti pointer dan kembali dengan pegas, dengan sentuhan yang ditangani oleh library.
---

# Kartu pegas

Kartu yang bisa diseret yang bekerja dengan mouse, jari, dan pena. Kartu mengikuti
pointer 1:1, lalu menyerahkan gerakannya ke pegas yang sama yang digunakan preset
lain.

## Kode

```html
<div class="card" id="card">Drag me</div>
```

```ts
import { createBend } from "elastixbend";

const card = document.querySelector<HTMLElement>("#card")!;

const bend = createBend(card, {
  preset: "drag",
  dragMaxRatio: 0.3,
  spring: { stiffness: 260, damping: 24 },
  autoTouchAction: true,
});
```

`autoTouchAction` menyimpan `touch-action` inline elemen, menetapkannya ke `none`
selama masa pakai instance, dan memulihkannya saat `destroy`. Jangan sertakan jika
stylesheet Anda sudah mendeklarasikan `touch-action: none`.

## Versi React

```tsx
import { Bend, useBendRef } from "elastixbend/react";

function Card() {
  return (
    <Bend preset="drag" dragMaxRatio={0.3} autoTouchAction>
      <div className="card">Drag me</div>
    </Bend>
  );
}
```

Gunakan `useBendRef` untuk pekerjaan per-frame apa pun. Jangan masukkan tarikan ke
dalam state React.

## Catatan

Displacement dibatasi oleh yang lebih kecil antara `max` dan `dragMaxRatio × card size`.
Jentikan terus bergerak dengan kecepatan band itu sendiri sebelum pegas membalikkannya.
Pointer yang dimulai pada tautan, tombol, input, dan teks yang dapat diedit
diabaikan, begitu juga klik kanan.

Trade-off-nya lokal: selama jari berada di kartu, kartu itu tidak meng-scroll
halaman. Di tempat lain scroll bersifat native.

## Selanjutnya

- [Gesek untuk menutup](/id/recipes/swipe-to-dismiss)
- [Referensi preset drag](/id/guide/drag)
