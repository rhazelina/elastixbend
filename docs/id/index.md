---
layout: home

hero:
  name: elastixbend
  text: Displacement scroll elastis
  tagline: Halaman scroll secara native. Offset kecil yang digerakkan pegas mengikuti gestur di tepi, tertinggal di belakang kecepatan scroll, atau mengikuti pointer, lalu memantul kembali.
  actions:
    - theme: brand
      text: Mulai dengan how-to
      link: /id/how-to/rubber-band-at-the-edge
    - theme: alt
      text: Referensi API
      link: /id/reference/options
    - theme: alt
      text: Bagikan kasus penggunaan Anda
      link: https://github.com/rhazelina/elastixbend/issues/new/choose

features:
  - title: Scroll tetap native
    details: Tidak ada preventDefault, tidak ada penulisan scroll, tidak ada perubahan touch-action secara default. Setiap listener input adalah listener pasif, sehingga trackpad, roda mouse, keyboard, scrollbar, dan screen reader tetap berfungsi.
  - title: Rasa yang sama di setiap perangkat
    details: Hambatan diterapkan pada jarak gestur kumulatif, dan substep tetap 1/240 s menggerakkan pegas. Satu tick roda mouse yang kasar dan dua puluh gerakan sentuh halus kembali diam di tempat yang sama.
  - title: Tanpa dependensi runtime
    details: 4.53 kB brotli untuk core. React adalah peer opsional, hanya diimpor melalui elastixbend/react.
  - title: Berhenti saat tidak ada yang bergerak
    details: Loop requestAnimationFrame dijadwalkan sesuai permintaan dan dibatalkan pada frame saat loop menjadi idle. Tidak ada ticker idle, tidak ada polling.
---

## Baru dan dalam pengerjaan

Halaman membawa label status saat sebuah fitur belum ada di rilis stabil:
<span class="eb-status eb-status--new">Baru</span> ditambahkan untuk rilis
berikutnya, <span class="eb-status eb-status--updated">Diperbarui</span>
berubah sejak rilis terakhir, <span class="eb-status eb-status--reworking">Re-Working</span>
sedang direvisi aktif. Tanpa label berarti stabil.

- <span class="eb-status eb-status--new">Baru</span>
  [Scroll indicator](/id/reference/scroll-indicator) — pill elastis transien
  di samping native scrollbar. Situs ini menjalankannya; gulir dan perhatikan
  tepinya. Mulai dari [how-to](/id/how-to/scroll-cue).
- <span class="eb-status eb-status--reworking">Re-Working</span>
  [Pengukuran device](/id/guide/device-measurement) — protokolnya sedang
  direvisi selagi hasil device nyata dikumpulkan.
- <span class="eb-status eb-status--reworking">Re-Working</span>
  Halaman home ini dan tema docs sedang dikerjakan ulang; tata letak dapat
  bergeser antar kunjungan selama pekerjaan itu berlangsung.

## Tiga puluh detik menuju tarikan pertama

```bash
npm install elastixbend
```

```ts
import { createBend } from "elastixbend";

const bend = createBend(document.querySelector("#stage")!, {
  preset: "edge",
});

// later
bend.destroy();
```

Itulah keseluruhan setupnya. `#stage` mendapat `translate3d` saat Anda menarik melewati
atas atau bawah halaman, dan kembali diam saat Anda berhenti.

## Tiga preset, satu kernel

Ketiga preset berbagi scheduler, integrator pegas, clamp, dan renderer.
Perbedaannya hanya pada apa yang menggerakkan target.

Mulailah dengan [panduan how-to](/id/how-to/rubber-band-at-the-edge) saat Anda menginginkan satu
hasil yang konkret. Baca [cara kerjanya](/id/guide/how-it-works) saat Anda ingin memahami aturan
di balik hasil tersebut.

## Kombinasikan dengan transform Anda sendiri

Renderer default menguasai `style.transform`. Jika elemen sudah memilikinya, atau
jika turunan `position: fixed` harus tetap terpin, beralihlah ke renderer variabel
CSS:

```ts
createBend(el, { render: "cssVar" });
```

```css
.stage {
  transform: translate3d(0, var(--bend-pull, 0px), 0);
}
```

Baca [Renderer](/id/reference/renderers) sebelum memilih.

## Kontraknya bersifat publik

Seluruh perilaku tertulis di
[SPEC.md](https://github.com/rhazelina/elastixbend/blob/main/SPEC.md), dan
alasan di balik desainnya ada di
[DECISIONS.md](https://github.com/rhazelina/elastixbend/blob/main/DECISIONS.md).
Jika situs ini dan spec pernah tidak sepakat, spec yang menang. Bila halaman ini dan SPEC.md berbeda, SPEC.md (English) yang menang.
