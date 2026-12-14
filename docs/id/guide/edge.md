---
description: Cara preset edge menarik konten saat gestur roda mouse atau sentuh mencapai tepi kontainer scroll, lalu memantul kembali.
---

# Preset edge

`preset: "edge"` (default) menarik konten ke luar saat gestur roda mouse atau sentuh
mencapai awal atau akhir kontainer scroll, lalu membuatnya memantul kembali.
Kontainer tersebut adalah dokumen secara default, atau target itu sendiri dengan
`scroller: "self"`.

```ts
createBend(el, {
  preset: "edge",
  releaseDelay: 140,
});
```

## Pemetaan gestur

| Gestur | Hasil |
|---|---|
| Ke luar di tepi awal (atas, atau kiri pada `axis: "x"`) | Tarikan positif, konten bergerak ke bawah atau ke kanan, membuka ruang |
| Ke luar di tepi akhir | Tarikan negatif, konten bergerak ke atas atau ke kiri |
| Ke dalam, ke arah halaman | Scroll normal, tanpa tarikan |
| Keyboard, scrollbar, scroll programmatik | Melepas band; tidak menggerakkannya |
| `pointerdown` saat displaced | Langsung kembali diam, sehingga klik tidak dapat mendarat pada target yang bergeser |
| Gestur di atas scroller bersarang yang masih memiliki ruang | Milik ancestor tersebut, bukan preset |
| Gestur di dalam band `scroller: "self"` | Diklaim oleh band tersebut, bahkan saat berada di tepi |

Tiga aturan terakhir penting dalam praktik. Modal dengan area scroll sendiri mempertahankan
gesturnya, band kedua yang terdaftar tidak melawan band pertama, dan tombol
di dalam band tetap dapat diklik. Lihat
[Kontainer scrolling](/id/guide/scrolling-containers).

## Sumbu

`axis: "x"` memindahkan preset yang sama ke sumbu horizontal:

```ts
createBend(el, { preset: "edge", axis: "x" });
```

Geometri, clamp tepi, dan input sentuh semuanya mengikuti sumbu yang dikonfigurasi. Input roda mouse
membaca `deltaX`, dan rentang scroll horizontal dokumen diukur
alih-alih rentang vertikalnya.

## Pelepasan

Setelah `releaseDelay` milidetik tanpa event roda mouse, preset melepas dan
memantul ke nol sambil membawa kecepatan band itu sendiri. Sentuh melepas saat `touchend`.

Nilai yang lebih rendah terasa terlalu reaktif; nilai yang lebih tinggi terasa lengket. Defaultnya
adalah `140`.

```ts
createBend(el, { preset: "edge", releaseDelay: 90 });
```

Band juga melepas saat:

- halaman scroll menjauh dari tepi dengan cara apa pun (keyboard, scrollbar, programmatik),
- `pointerdown` terjadi,
- `settle()`, `pause()`, atau `destroy()` dipanggil.

## Mengabaikan gestur

`ignore` menerima elemen asal event dan mengembalikan `true` untuk membiarkannya saja.
Gunakan untuk widget bersarang yang harus mempertahankan scrollingnya sendiri:

```ts
createBend(el, {
  preset: "edge",
  ignore: (origin) => origin.closest("[data-own-scroll]") !== null,
});
```

Callback berlaku untuk asal roda mouse dan sentuh. Mengembalikan `true` berarti
library tidak memulai gestur untuk event tersebut.

## Catatan penting

- Hanya roda mouse dan sentuh yang menggerakkan `edge`. Scrolling keyboard dan drag scrollbar
  melepas band alih-alih menariknya, keduanya bukan gestur yang dapat Anda beri tarikan karet.
- `edge` membaca event roda mouse. Library smooth-scroll yang juga mengonsumsi input
  roda mouse akan menggandakan efeknya dengannya. Gunakan [`surface`](/id/guide/surface) sebagai gantinya saat
  dikombinasikan dengan library tersebut.
- Renderer default mengambil alih `transform` dan membuat containing block.
  Lihat [Renderer](/id/reference/renderers) jika itu menjadi masalah.
