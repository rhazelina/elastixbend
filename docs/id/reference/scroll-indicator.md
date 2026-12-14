---
description: Entry point scroll indicator, kontrak pasifnya, dan cara pill dipetakan dari scroll.
status: new
---

# Indikator scroll

Pill elastis transien — track, thumb, dan lingkaran di dalam thumb — yang
mencerminkan posisi scroll di samping native scrollbar. Entry point-nya
terpisah, jadi mengimpor core tidak pernah menariknya ke bundle produksi.

```ts
import { attachScrollIndicator } from "elastixbend/scroll-indicator";

const indicator = attachScrollIndicator({ idleFadeMs: 1200 });

// a local scroller, horizontal:
// attachScrollIndicator({ scroller: gallery, axis: "x" });

// later
indicator.destroy();
```

## API

```ts
function attachScrollIndicator(options?: ScrollIndicatorOptions): ScrollIndicatorHandle;

interface ScrollIndicatorOptions {
  scroller?: HTMLElement;               // absent = the document
  axis?: "x" | "y";                     // default "y"
  bend?: BendInstance;                  // same axis; enables the edge cue
  stretch?: number;                     // default 0.35
  dotLag?: number;                      // seconds, default 0.05
  idleFadeMs?: number | null;           // default 1200; null = always visible
  inset?: number;                       // px from the edge, default 10
  thickness?: number;                   // px, default 14
  spring?: { stiffness?: number; damping?: number; mass?: number };
  respectReducedMotion?: boolean;       // default true
}

interface ScrollIndicatorHandle {
  refresh(): void;
  destroy(): void;
}
```

`refresh()` mengukur ulang scroller setelah konten atau viewport berubah.
`destroy()` menghapus pill, listener-nya, dan style apa pun yang dipromosikan
untuk memposisikan scroller lokal. Memanggilnya di server adalah no-op.

## Cara pill bergerak

- Panjang thumb adalah proporsi konten yang terlihat, dan pusatnya mengikuti
  progres scroll. Stretch menumbuhkan thumb mengitari pusat itu, jadi posisi
  yang dilaporkan tidak pernah bergeser saat pill memanjang.
- Kecepatan scroll membuat thumb meregang dan lingkaran tertinggal dari arah
  gerak; keduanya settle pada pegas lalu frame loop tidur.
- `bend` yang di-link menambah regangan ke luar selama band menarik melewati
  tepi.
- Pill muncul selama scrolling atau pulling, lalu memudar setelah
  `idleFadeMs` tanpa aktivitas. Atur `idleFadeMs: null` untuk membuatnya selalu
  terlihat.

Warnai pill dari stylesheet halaman:

```css
.indicator-host {
  --bend-scrollbar-track: rgba(23, 21, 15, 0.16);
  --bend-scrollbar-thumb: rgba(23, 21, 15, 0.55);
  --bend-scrollbar-dot: #f4f1ea;
}
```

## Yang tidak dilakukannya

Indikator ini adalah pendamping native scrollbar, bukan penggantinya:

- Ia tidak pernah menulis posisi scroll. Ia membaca offset dan menulis
  transform pada DOM-nya sendiri.
- Ia tidak pernah menyembunyikan, menata, atau mencegat native scrollbar. Ia
  tidak menyetel `scrollbar-width`, `scrollbar-color`, atau aturan
  `::-webkit-scrollbar` apa pun.
- Ia tidak menangkap input: `pointer-events: none`, tanpa fokus, tanpa
  handler. Klik menembus ke halaman di bawahnya.
- Ia `aria-hidden`. Native scrollbar sudah mengekspos posisi dan kontrol ke
  teknologi bantu; pill menambahkan pengumuman kedua atas hal yang sama, jadi
  secara desain ia tidak mengumumkan apa pun.
- Di bawah `prefers-reduced-motion: reduce`, stretch, lag lingkaran, dan fade
  dimatikan. Thumb tetap mengikuti posisi scroll, karena gerakan itu adalah
  scroll milik user sendiri, bukan animasi otonom.

Kernel metrik murninya diekspor untuk pengujian dan rendering baca-saja khusus:

```ts
import { computeScrollIndicatorMetrics, scrollVelocityNorm } from "elastixbend/scroll-indicator";
```

## Berikutnya

- [Instance & state](/id/reference/instance)
- [Overlay debug](/id/reference/debug-overlay)
