---
description: Referensi lengkap semua opsi createBend, termasuk tipe, nilai default, dan perilaku tiap opsi.
---

# Opsi

```ts
createBend(element, options?: BendOptions): BendInstance;
```

Semua opsi bersifat opsional. Opsi dibaca **sekali** saat pembuatan; tidak ada
`setOptions`. Hancurkan dan buat ulang untuk mengubah rasanya.

## Opsi tingkat atas

| Opsi | Tipe | Default | Catatan |
|---|---|---|---|
| `preset` | `"edge" \| "surface" \| "drag"` | `"edge"` | Apa yang menggerakkan perpindahan |
| `axis` | `"x" \| "y"` | `"y"` | Sumbu untuk geometri, input, dan rendering |
| `resistance` | `number \| { wheel?, touch? }` | `{ wheel: 5, touch: 3 }` | Pembagi pada jarak gestur kumulatif |
| `curve` | `"linear" \| "ease"` | `"linear"` | Bentuk yang diterapkan setelah hambatan |
| `max` | `{ px?, ratio? }` | `{ px: 120, ratio: 0.18 }` | Plafon tarikan |
| `spring` | `{ stiffness?, damping?, mass? }` | `{ stiffness: 200, damping: 25, mass: 1 }` | Konfigurasi integrator |
| `render` | `"transform" \| "cssVar"` | `"transform"` | Cara perpindahan mencapai DOM |
| `lagFactor` | `number` | `0.04` | Hanya `surface`; lag dalam detik |
| `drag` | `"element"` | `"element"` | Hanya `drag`; apa yang diikat pointer |
| `dragMaxRatio` | `number` | `0.22` | Hanya `drag`; plafon sebagai fraksi ukuran target |
| `autoTouchAction` | `boolean` | `false` | Hanya `drag`; tetapkan dan pulihkan `touch-action: none` selama masa hidup instance |
| `scroller` | `"document" \| "self"` | `"document"` | Apa yang menyediakan rentang scroll |
| `threshold` | `{ ratio?, velocity? }` | nonaktif | Siagakan gestur melewati jarak atau kecepatan lepas |
| `onArm` | `(state: BendState) => void` |, | Dipicu sekali saat `threshold` terlampaui |
| `onRelease` | `(state: BendState) => void` |, | Dipicu di akhir gestur saat `armed` masih true |
| `ignore` | `(element: Element) => boolean` |, | Biarkan asal gestur yang cocok apa adanya |
| `releaseDelay` | `number` | `140` | Hanya `edge`; ms keheningan sebelum release |
| `respectReducedMotion` | `boolean` | `true` | Buat efek menjadi inert saat gerakan dikurangi |
| `debug` | `boolean` | `false` | Catat pelanggaran kontrak satu kali |

## `resistance`

Angka biasa berlaku untuk setiap kelas input. Bentuk objek menyetel wheel dan
touch secara terpisah; kunci yang tidak disebutkan mempertahankan default-nya.

```ts
createBend(el, { resistance: 4 });                 // both classes
createBend(el, { resistance: { touch: 6 } });      // wheel keeps 5
createBend(el, { resistance: { wheel: 8, touch: 4 } });
```

Hambatan adalah pembagi, jadi angka yang lebih tinggi berarti tarikan karet
yang lebih berat. Ia berlaku untuk jarak gestur kumulatif, tidak pernah untuk
satu event. Beralih kelas input di tengah gestur memulai gestur baru
alih-alih memakai ulang jumlah yang sedang berjalan.

## `curve`

| Nilai | Rumus |
|---|---|
| `"linear"` | `d / resistance` |
| `"ease"` | `limit × (1 − exp(−|d / resistance| / limit))`, dengan tanda dipertahankan |

`ease` dimulai dengan kemiringan yang sama seperti `linear` dan menjenuh menuju
batas tarikan, jadi gestur panjang tetap menggerakkan tarikan karet sedikit
alih-alih menempelkannya.

## `max`

Plafon efektifnya adalah `min(px, ratio × viewport)`, jadi ponsel tidak
mendapat tarikan sebesar desktop.

| Kunci | Tipe | Default | Arti |
|---|---|---|---|
| `px` | `number` | `120` | Plafon absolut dalam piksel CSS |
| `ratio` | `number` | `0.18` | Plafon sebagai fraksi viewport |

## `spring`

| Kunci | Tipe | Default | Arti |
|---|---|---|---|
| `stiffness` | `number` | `200` | Gaya pemulih, dalam s⁻² |
| `damping` | `number` | `25` | Kehilangan energi, dalam s⁻¹ |
| `mass` | `number` | `1` | Inersia |

Redaman kritis adalah `2 × sqrt(stiffness × mass)`. Rasio defaultnya sekitar
`0.88`, jadi tarikan karet sedikit overshoot sebelum kembali diam.

## `lagFactor`

Hanya `surface`. Targetnya adalah `-velocity × lagFactor`, jadi nilai ini
adalah jumlah detik tarikan karet berperilaku seolah tertinggal di belakang
scroll. Semakin besar semakin berat.

## `ignore`

Menerima asal wheel atau touch dan mengembalikan `true` untuk membiarkan
gestur tersebut apa adanya. Tarikan karet `scroller: "self"` yang terdaftar
sudah mengklaim gesturnya sendiri, jadi gunakan `ignore` untuk widget yang
bukan tarikan karet, seperti peta atau slider.

```ts
createBend(el, {
  ignore: (origin) => origin.closest("[data-own-scroll]") !== null,
});
```

## `releaseDelay`

Hanya `edge`. Milidetik keheningan wheel sebelum tarikan karet lepas dan
pegas memantulkannya kembali. Touch tetap lepas pada `touchend` apa pun yang
terjadi.

## `autoTouchAction`

Hanya `drag`. Saat `true`, instance menyimpan `touch-action` inline elemen,
mengaturnya ke `none`, dan memulihkan nilai yang disimpan saat `destroy`.
Default tetap `false`, jadi stylesheet tetap pemilik gestur kecuali Anda
secara eksplisit menyerahkan tugas itu ke library. `debug` tidak
memperingatkan saat opsi ini aktif.

```ts
createBend(card, { preset: "drag", autoTouchAction: true });
```

Gunakan ini saat build ponsel terus kehilangan drag akibat scrolling native.
Konsekuensinya tidak berubah: saat jari berada di elemen, elemen itu tidak
meng-scroll halaman.

## `scroller`

Secara default preset `edge` mengukur rentang scroll dokumen. Tetapkan
`scroller: "self"` untuk mengukur rentang elemen target itu sendiri, yang
dibutuhkan oleh galeri horizontal, carousel, atau daftar chat.

```ts
createBend(gallery, { preset: "edge", axis: "x", scroller: "self" });
```

Renderer transform menulis ke target itu sendiri. Dengan `scroller: "self"`
itu berarti kontainer scroll yang bergerak, bukan konten di dalamnya. Ini
penting: mentransform konten akan memperbesar `scrollWidth` elemen itu
sendiri, jadi tepinya akan bergerak saat gestur sedang berjalan.

Tarikan karet tingkat dokumen mengabaikan gestur yang asal-usulnya berada di
dalam instance `scroller: "self"` lain. Instance terdekat yang memiliki
gestur tersebut, bahkan saat scroller-nya sudah berada di tepi. Lihat
[Kontainer yang bisa di-scroll](/id/guide/scrolling-containers).

## `threshold`

Threshold menambahkan deteksi maksud di atas gerakan yang ada. Ia tidak
mengubah pegas atau penanganan input.

| Kunci | Tipe | Arti |
|---|---|---|
| `ratio` | `number` | Fraksi plafon tarikan karet yang dapat dicapai |
| `velocity` | `number` | Kecepatan lepas absolut dalam px/s |

`ratio` menggunakan plafon yang benar-benar dapat dicapai preset. Untuk
`drag`, plafon itu adalah yang lebih kecil antara `max` dan
`dragMaxRatio × target size`, jadi `0.5` berarti separuh perjalanan kartu itu
sendiri, bukan separuh viewport.

```ts
createBend(card, {
  preset: "drag",
  threshold: { ratio: 0.5, velocity: 600 },
  onArm: (state) => card.classList.add("armed"),
  onRelease: (state) => {
    if (state.armed) dismiss(card);
  },
});
```

`state.progress` adalah tarikan absolut sebagai fraksi dari plafon yang sama,
dijepit ke `0..1`. `state.armed` bernilai true dari saat melampaui sampai
release, dan mati lagi jika gestur kembali di bawah threshold. Objek yang
diteruskan ke `onRelease` adalah salinan, jadi flag `armed`-nya tetap true
setelah callback.

Hilangkan kedua kunci untuk menjaga fitur tetap nonaktif. Mengatur salah satu
kunci ke `0` valid dan akan siaga pada gerakan apa pun.

## `respectReducedMotion`

Saat `true` dan pengguna lebih memilih gerakan yang dikurangi, instance
menjadi inert: state tetap `idle`, tidak ada listener yang dipasang, dan DOM
tidak tersentuh. Preferensi ini dipantau, jadi mengubahnya langsung berlaku
pada instance yang sama tanpa remount. Menjadi inert akan membongkar efek dan
memulihkan style target; subscriber dan flag paused bertahan melewati
peralihan.

Saat `false`, tidak ada listener media query yang dipasang sama sekali.

## `debug`

Mencatat pelanggaran kontrak satu kali: elemen yang sudah memiliki transform,
atau turunan `position: fixed` yang akan bergerak bersama tarikan karet. Ia
tidak mengubah perilaku.

## Tipe lengkap

```ts
interface BendOptions {
  preset?: "edge" | "surface";
  axis?: "x" | "y";
  resistance?: number | { wheel?: number; touch?: number };
  curve?: "linear" | "ease";
  max?: { px?: number; ratio?: number };
  spring?: { stiffness?: number; damping?: number; mass?: number };
  render?: "transform" | "cssVar";
  lagFactor?: number;
  ignore?: (element: Element) => boolean;
  releaseDelay?: number;
  respectReducedMotion?: boolean;
  debug?: boolean;
}
```
