---
description: Ketahui perilaku browser dan stylesheet yang sengaja tidak ditangani elastixbend.
---

# Batasan

Beberapa perilaku menjadi urusan browser atau stylesheet. Halaman ini
mengumpulkan kasus-kasus di mana `elastixbend` sengaja tidak melakukan apa pun.

## Turunan fixed ikut bergerak bersama tarikan karet

Renderer `transform` menulis transform pada target. Ancestor yang ditransform
menjadi containing block untuk turunan `position: fixed`, jadi navbar atau
tombol melayang di dalam target ikut bergeser bersama tarikan karet. Ini
adalah perilaku CSS, bukan sesuatu yang dapat dikompensasikan library tanpa
memindahkan elemen Anda ke sana kemari.

Tiga perbaikan berikut berhasil:

1. Letakkan elemen fixed di luar target yang ditransform, sebagai sibling.
2. Gunakan `position: sticky` di dalam parent yang secara alami bisa di-scroll.
3. Gunakan `render: "cssVar"` dan terapkan `--bend-pull` pada satu elemen yang
   ingin Anda gerakkan, dengan membiarkan sisa subtree di luar transform.

Dengan `debug: true`, turunan fixed dilaporkan satu kali saat pembuatan.
Pemindaian dibatasi dan melewatkan root dokumen yang besar, jadi anggap ini
sebagai petunjuk, bukan jaminan.

## Tarikan untuk refresh native

Di Chrome dan Safari mobile, tarikan ke bawah di bagian atas halaman dapat
memicu gestur refresh bawaan browser. Library ini tidak pernah memanggil
`preventDefault`, jadi gestur itu tidak ditekan. Jika aplikasi Anda yang
memiliki aksi refresh, batasi perilaku native tersebut di CSS:

```css
html {
  overscroll-behavior-y: contain;
}
```

Lalu gunakan `threshold` pada preset `edge` untuk menggerakkan state refresh
Anda sendiri. Lihat [Tarik untuk refresh](/id/recipes/pull-to-refresh).

## Target drag bersarang

Registri kepemilikan mencakup gestur wheel dan touch pada tarikan karet dengan
self-scrolling. Dua instance `drag` pada elemen bersarang tidak didamaikan:
keduanya melihat pointer yang sama. Hindari membuat target drag bersarang,
atau berikan `ignore` pada instance luar.

## Library smooth-scroll

Tidak ada adapter Lenis atau Locomotive. `surface` membaca kecepatan scroll
native dan `edge` membaca posisi scroll native, jadi keduanya tidak menulis ke
state yang sama yang dianimasikan oleh library smooth-scroll. Menggabungkan
`edge` dengan library smooth-scroll pada dokumen yang sama memberi kedua
library gestur yang sama dan dua pemahaman berbeda tentang di mana tepinya
berada. Gunakan `surface` untuk dokumen, atau ikatkan `edge` ke scroller lokal
dengan `scroller: "self"`. Lihat
[Koeksistensi smooth-scroll](/id/recipes/smooth-scroll-coexistence).

## Perubahan opsi

Opsi dibaca sekali. Tidak ada `setOptions`. Hancurkan dan buat ulang instance
untuk mengubah pegas, sumbu, atau preset. Binding React tetap mengikuti aturan
yang sama: berikan `key` baru ke `<Bend>` saat opsi berubah.

## Dukungan lingkungan

Efek ini memerlukan `requestAnimationFrame`, `matchMedia`, dan CSS modern.
CommonJS dan browser sebelum 2020 bukan target. Mengimpor di server aman, dan
`createBend` di sana mengembalikan instance inert dengan state idle. Efek baru
mulai setelah panggilan memiliki elemen browser untuk diikat.
