---
description: Gunakan preset edge pada scroller horizontal atau vertikal dengan scroller self tanpa mengubah lebar scroll.
---

# Kontainer yang bisa di-scroll

Preset `edge` biasanya membaca rentang scroll dokumen. Dengan
`scroller: "self"` preset ini membaca rentang elemen target, jadi tarikan
karet yang sama bekerja pada galeri horizontal, carousel, kolom kanban,
daftar modal, atau panel chat.

## Ke mana transform diterapkan

Pasang instance pada elemen yang di-scroll.

```html
<div class="gallery" id="gallery">
  <div class="track">
    <article>One</article>
    <article>Two</article>
    <article>Three</article>
  </div>
</div>
```

```css
.gallery {
  display: flex;
  overflow-x: auto;
  overscroll-behavior-x: contain;
}
```

```ts
import { createBend } from "elastixbend";

const gallery = document.querySelector<HTMLElement>("#gallery")!;
const bend = createBend(gallery, {
  preset: "edge",
  axis: "x",
  scroller: "self",
});
```

Dengan renderer `transform`, tarikan karet menulis ke target itu sendiri.
Dalam hal ini targetnya adalah kontainer scroll, bukan track di dalamnya.
Perbedaan ini bukan sekadar gaya. Transform pada track berkontribusi pada
overflow yang bisa di-scroll dari kontainer, jadi `scrollWidth` bertambah
persis sebesar jarak tarikan dan tepinya bergerak saat gestur sedang berjalan.
Transform pada kontainer membiarkan rentang scroll-nya sendiri tidak tersentuh.

Aturan yang sama berlaku pada sumbu vertikal: ikatkan ke panel dengan
`overflow-y: auto`, bukan ke daftar di dalamnya.

## Siapa pemilik gestur

Tarikan karet tingkat dokumen dan tarikan karet `scroller: "self"` dapat hidup
berdampingan di halaman yang sama. Setiap self-scroller terdaftar mengklaim
gestur yang dimulai di dalamnya, bahkan saat sudah berada di tepi di mana
scroll chaining seharusnya menyerahkan event ke dokumen. Elemen terdaftar
terdekat yang menang, jadi galeri bersarang tidak menarik dua tarikan karet
sekaligus.

Ini hanya kepemilikan atas tarikan karet visual. Scrolling native tidak
tersentuh, dan tidak ada listener yang memanggil `preventDefault`.

## Membaca rentangnya

Geometri membaca `scrollLeft` atau `scrollTop` dan `scrollWidth` atau
`scrollHeight` yang sesuai saat pembuatan, lalu menginvalidasikan maksimumnya
saat resize atau event `ResizeObserver`. Ia tidak pernah menulis posisi scroll.
Pembacaan layout dijauhkan dari frame animasi.

Kontainer tanpa rentang scroll melaporkan batas nol dan tidak pernah menarik.
Jika Anda membangun konten setelah membuat instance, panggil utilitas geometri
yang diekspor atau buat ulang instance setelah daftarnya kembali diam.

## Resep

Lihat [Galeri horizontal elastis](/id/recipes/elastic-horizontal-gallery) untuk
contoh lengkap, dan [Batasan](/id/guide/limitations) untuk perilaku CSS yang
tetap menjadi tanggung jawab halaman.
