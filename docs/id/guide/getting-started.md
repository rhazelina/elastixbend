---
description: Cara memasang elastixbend, membuat instance pertama, dan memilih preset yang tepat.
status: updated
---

# Memulai

`elastixbend` menambahkan offset elastis ke sebuah elemen selagi halaman terus
melakukan scroll secara native. Ini bukan library scroll: library ini tidak pernah memiliki posisi scroll,
tidak pernah menghaluskannya, dan tidak pernah menggantikan scrollbar.

## Baca ini terlebih dahulu

Tiga konsekuensi dari desain ini patut diketahui sebelum Anda memasang apa pun.

1. **Target menjadi containing block.** Dengan renderer `transform`
   default, child `position: fixed` di dalam target bergerak bersama band.
   Letakkan elemen fixed di luar wrapper, atau gunakan `render: "cssVar"`.
2. **`drag` membutuhkan `touch-action: none` pada target.** Deklarasi tersebut menjadi tanggung jawab
   CSS Anda secara default. Tanpanya, drag sentuh berfungsi di desktop dan gagal di
   ponsel. Berikan `autoTouchAction: true` jika Anda ingin instance yang mengaturnya dan
   memulihkannya.
3. **Tidak ada adapter Lenis.** `surface` berfungsi berdampingan dengan library
   smooth-scroll karena membaca posisi scroll. `edge` membaca roda mouse dan sentuhan di
   tepi native, sehingga library smooth-scroll dapat menarik band yang sama dua kali. Lihat
   [Koeksistensi dengan smooth-scroll](/id/recipes/smooth-scroll-coexistence).

Masing-masing adalah trade-off yang sengaja dibuat library, bukan fitur yang hilang.
Detailnya ada di [Keterbatasan](/id/guide/limitations).

## Instalasi

```bash
npm install elastixbend
```

Paket ini hanya ESM dan tidak memiliki dependensi runtime. React adalah peer opsional,
hanya dibutuhkan jika Anda mengimpor `elastixbend/react`.

```ts
import { createBend } from "elastixbend";
```

Tidak ada stylesheet yang perlu diimpor. Library menulis style inline dan memulihkannya
saat `destroy()`.

## Bend pertama Anda

```ts
import { createBend } from "elastixbend";

const stage = document.querySelector<HTMLElement>("#stage");

if (stage) {
  const bend = createBend(stage, { preset: "edge" });

  // When the component unmounts or the page is torn down:
  bend.destroy();
}
```

Panggil di browser, setelah elemen ada. Mengimpor modul aman untuk
SSR. Memanggil `createBend` di server juga aman saat ini: fungsi tersebut mengembalikan
instance inert dengan state idle dan tanpa pekerjaan DOM, sehingga sebuah hook dapat menahannya selama
hydration. Lihat [React dan SSR](/id/guide/react#ssr).

::: tip Pilih elemen yang bergerak dengan sengaja
Target adalah elemen yang bergerak. Membungkus konten halaman Anda dalam `<div>`
dan membuat bend pada wrapper tersebut menjaga child `position: fixed` tetap di luar containing
block. Lihat [Renderer](/id/reference/renderers).
:::

Instance tidak melakukan apa pun sampai gestur pertama. Pembuatannya tidak memulai
loop `requestAnimationFrame`.

## Preset sekilas

| Preset | Input | Perilaku |
|---|---|---|
| `edge` (default) | Roda mouse dan sentuhan di tepi scroll, dokumen atau `scroller: "self"` | Konten tertarik ke luar, lalu memantul kembali setelah `releaseDelay` tanpa aktivitas |
| `surface` | Sumber scroll apa pun | Konten tertinggal di belakang kecepatan scroll sebesar `lagFactor` detik |

```ts
createBend(el, { preset: "surface", lagFactor: 0.04 });
```

Baca [Preset edge](/id/guide/edge) dan [Preset surface](/id/guide/surface) untuk perilaku lengkap
masing-masing.

## React

```tsx
import { Bend } from "elastixbend/react";

export function Page() {
  return (
    <Bend preset="edge" className="stage">
      <Content />
    </Bend>
  );
}
```

`<Bend>` me-render wrapper `<div>`, membuat instance saat mount, dan menghancurkannya
saat unmount. Opsi dibaca sekali; lakukan remount dengan `key` jika opsi perlu
berubah. Lihat [React](/id/guide/react).

## Entry point

Core adalah satu-satunya entry point yang dibutuhkan halaman yang memakai bend.
Tiga entry point opsional berada di sampingnya dan hanya diimpor jika dipakai:

| Entry point | Yang ditambahkan |
|---|---|
| `elastixbend/react` | Komponen `<Bend>` dan hook |
| `elastixbend/debug` | Overlay baca-saja berisi pull, kecepatan, dan fase |
| `elastixbend/scroll-indicator` | Pill elastis transien yang mencerminkan posisi scroll di samping native scrollbar |

Scroll indicator tidak pernah menulis posisi scroll atau menggantikan native
scrollbar — ia adalah cue pendamping, dan situs ini menjalankannya. Lihat
[Tampilkan cue scroll di samping scrollbar](/id/how-to/scroll-cue).

## Gerakan berkurang

Jika pengguna lebih memilih gerakan berkurang, efeknya menjadi inert bukan lebih lambat:
tidak ada listener yang dipasang, `subscribe` tidak pernah aktif, dan DOM tidak tersentuh.
Itu adalah defaultnya. Nonaktifkan hanya jika Anda memiliki alasan:

```ts
createBend(el, { respectReducedMotion: false });
```

## Langkah berikutnya

- [Cara kerjanya](/id/guide/how-it-works): delapan invariant dan state machine.
- [Penyetelan](/id/guide/tuning): hambatan, kurva, pegas, dan batas.
- [Referensi opsi](/id/reference/options): setiap opsi, tipe, dan default.
