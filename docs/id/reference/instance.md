---
description: Referensi API createBend, BendState, dan BendInstance beserta perilaku subscribe, settle, pause, resume, destroy, dan mesin statusnya.
---

# Instans & state

## `createBend`

```ts
function createBend(element: HTMLElement, options?: BendOptions): BendInstance;
```

Membuat instans yang terikat pada `element`. Aman dipanggil pada elemen yang berbeda. Dua
instans pada elemen yang sama diizinkan, tetapi akan berebut `style.transform`;
tidak ada yang mendeteksinya untuk Anda.

Instans tidak menyentuh DOM sampai gestur pertama.

## `BendState`

```ts
interface BendState {
  readonly pull: number;      // CSS pixels; positive = down/right
  readonly velocity: number;  // px per second
  readonly phase: "idle" | "pulling" | "settling";
  readonly progress: number;  // absolute pull / ceiling, clamped to 0..1
  readonly armed: boolean;    // true while past `threshold`
}
```

Objeknya **digunakan ulang**. Baca field-nya; jangan menyimpan objeknya dan mengharapkan
nilai baru. `instance.state` selalu mengembalikan referensi yang sama.

`progress` berguna untuk menskalakan spinner atau sheet seiring gestur bertumbuh.
`armed` mencerminkan opsi `threshold` dan selalu false ketika tidak ada threshold
yang dikonfigurasi. Snapshot yang diserahkan ke `onRelease` adalah salinan, sehingga nilai
`armed`-nya bertahan melewati kembalinya pegas ke posisi diam.

## `BendInstance`

```ts
interface BendInstance {
  readonly state: BendState;
  subscribe(listener: (state: BendState) => void): () => void;
  settle(): void;
  pause(): void;
  resume(): void;
  destroy(): void;
}
```

| Member | Perilaku |
|---|---|
| `state` | Snapshot langsung, diubah di tempat |
| `subscribe(fn)` | Terpicu sekali per frame animasi yang mengubah tarikan, bukan sekali per event input. Mengembalikan fungsi unsubscribe |
| `settle()` | Memulai pegas kembali segera, dengan membawa kecepatan saat ini |
| `pause()` | Menurunkan tarikan ke posisi diam dan menghentikan loop |
| `resume()` | Mengaktifkan kembali instans setelah `pause()` |
| `destroy()` | Menghapus listener, memulihkan `style.transform` dan `style.willChange`, mengatur ulang state ke idle. Idempoten |

`subscribe` ditujukan untuk konsumen per-frame. Jika Anda membutuhkan state React, gunakan
`useBendPhase` atau `useBendRef` alih-alih berlangganan pada tarikan.

## Mesin status

```
        gesture at edge / scroll velocity
idle ─────────────────────────────────────▶ pulling
  ▲                                          │
  │                                          │ release / quiet period
  │        settled                           ▼
  └──────────────────────────────────── settling ◀── settle()
```

- **`idle`**: tidak ada pekerjaan yang dijadwalkan; tidak ada `requestAnimationFrame` yang tertunda.
- **`pulling`**: sebuah preset menulis displacement setiap frame.
- **`settling`**: integrator bergerak menuju target.

Loop dijadwalkan sesuai kebutuhan dan penjadwalannya dibatalkan pada frame saat ia menjadi idle.

## Gerakan berkurang

Dengan `prefers-reduced-motion: reduce` dan `respectReducedMotion: true`, instans
bersifat inert: state tetap `idle`, tidak ada listener yang dipasang, dan DOM
tidak disentuh. Bentuknya tidak berubah, sehingga kode pemanggil tidak memerlukan percabangan.

Preferensi ini reaktif. Ketika berubah, instans membongkar atau memulai efeknya sendiri.
Langganan yang sudah ada dan flag paused tetap bertahan, sehingga
binding React tidak perlu remount ketika pengguna mengubah pengaturan OS.

## Ekspor ulang

Core juga mengekspor bagian-bagian yang digunakan untuk membangun preset:
`resolveOptions`, `dampingRatio`, `pullLimit`, `resist`, `resistEase`,
`clampToEdge`, `normalizeWheel`, `createVelocityTracker`, `createGeometry`,
`edgeAt`, konstanta `DEFAULT_*`, dan semua tipe publik. Lihat
[Utilitas](/id/reference/utilities).

Antarmuka host preset (`PresetHost`, `PresetModule`) memiliki tipe tetapi tidak
diekspor, sehingga preset kustom dari luar paket tidak didukung.
