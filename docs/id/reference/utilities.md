---
description: Referensi utilitas inti elastixbend yang diekspor untuk opsi, pegas, resistance, batas, input, geometri, konstanta, dan tipe.
---

# Utilitas

Core mengekspor bagian-bagian yang digunakan untuk membangun preset. Bagian-bagian itu berguna untuk
pengujian, pengukuran, dan driver kustom.

```ts
import {
  resolveOptions,
  dampingRatio,
  pullLimit,
  resist,
  resistEase,
  clampToEdge,
  normalizeWheel,
  createVelocityTracker,
  createGeometry,
  edgeAt,
  DEFAULT_MAX_PX,
  // …
} from "elastixbend";
```

## Opsi

### `resolveOptions(options?)`

```ts
function resolveOptions(options?: BendOptions): ResolvedOptions;
```

Menerapkan nilai default dan mengembalikan objek yang teratasi sepenuhnya. `resistance` menjadi
`{ wheel, touch }`, `max` dan `spring` menjadi wajib, dan `preset`, `axis`,
`curve`, serta `render` diisi.

## Pegas

### `dampingRatio(config)`

```ts
function dampingRatio(config: SpringConfig): number;
```

Mengembalikan `damping / (2 × sqrt(stiffness × mass))`. Di bawah `1` nilai melewati target, pada `1`
bersifat kritis, di atas `1` bersifat lamban.

## Resistance dan batas

### `resist(delta, resistance)`

```ts
function resist(delta: number, resistance: number): number;
```

Pembagian linear: `delta / resistance`. Resistance yang tidak positif mengembalikan
delta apa adanya.

### `resistEase(delta, resistance, limit)`

```ts
function resistEase(delta: number, resistance: number, limit: number): number;
```

Pembagian linear diikuti saturasi menuju `limit`:
`sign(d) × limit × (1 − exp(−|d / resistance| / limit))`. Limit yang tidak positif
kembali ke `resist`.

### `pullLimit(px, ratio, viewport)`

```ts
function pullLimit(px: number, ratio: number, viewport: number): number;
```

Mengembalikan `max(0, min(px, viewport × ratio))`, batas atas efektif untuk
viewport saat ini.

### `clampToEdge(value, limit, edge)`

```ts
function clampToEdge(value: number, limit: number, edge: "start" | "end"): number;
```

Clamp yang sadar arah. `"start"` menjaga nilai tetap antara `0` dan `limit`;
`"end"` menjaganya tetap antara `-limit` dan `0`.

::: warning Berubah pada 0.2.0
Sisi-sisinya adalah `"start"` dan `"end"`, bukan `"top"` dan `"bottom"`, sesuai dengan
`edgeAt`.
:::

## Input

### `normalizeWheel(event, axis, viewport)`

```ts
function normalizeWheel(
  event: WheelEvent,
  axis: "x" | "y",
  viewport: { width: number; height: number },
): number;
```

Membaca `deltaX` atau `deltaY` dan menormalkan `deltaMode`: mode baris mengalikan dengan
`100 / 6`, mode halaman mengalikan dengan dimensi viewport. Mode piksel diteruskan apa adanya.

### `createVelocityTracker()`

```ts
interface VelocityTracker {
  push(value: number, now: number): number;
  velocity(): number;
  reset(): void;
}
```

Kecepatan dua sampel atas **displacement**, bukan atas delta input mentah. Beri
tracker ini posisi tarikan karet dan tracker ini mengembalikan px/s yang cocok dengan yang terlihat mata.

## Geometri

### `createGeometry(axis?)`

```ts
function createGeometry(axis?: "x" | "y"): Geometry;
```

Mengukur rentang scroll dokumen pada satu axis dan mengawasi perubahan dengan
`ResizeObserver` dan resize viewport. Mengekspos `offset`, `limit`, `refresh()`,
`watch(fn)`, dan `destroy()`.

Axis ditetapkan pada saat pembuatan: halaman horizontal dan halaman vertikal mengukur
rentang yang berbeda, dan satu geometri tidak dapat melaporkan keduanya tanpa pembacaan layout
kedua per watcher.

### `edgeAt(offset, limit, tolerance?)`

```ts
function edgeAt(
  offset: number,
  limit: number,
  tolerance?: number, // default 1
): "start" | "end" | null;
```

Mengembalikan tepi scroll mana yang menjadi tempat offset berada, dengan toleransi satu piksel untuk
offset fraksional yang dihasilkan oleh penskalaan tampilan dan zoom browser.

## Konstanta

| Ekspor | Nilai |
|---|---|
| `DEFAULT_RESISTANCE_WHEEL` | `5` |
| `DEFAULT_RESISTANCE_TOUCH` | `3` |
| `DEFAULT_MAX_PX` | `120` |
| `DEFAULT_MAX_RATIO` | `0.18` |
| `DEFAULT_RELEASE_DELAY` | `140` |
| `DEFAULT_LAG_FACTOR` | `0.04` |
| `DEFAULT_SPRING` | `{ stiffness: 200, damping: 25, mass: 1 }` |

Konstanta internal lainnya, substep 1/240 s, epsilon settle, penahanan surface,
dan ambang lompatan anchor, tidak diekspor dan bukan bagian dari
kontrak.

## Tipe

`Axis`, `BendInstance`, `BendOptions`, `BendState`, `Curve`, `MaxPull`, `Phase`,
`PresetName`, `RenderKind`, `Resistance`, `ResistanceConfig`, dan `SpringConfig`
diekspor sebagai tipe. Antarmuka host preset tidak.
