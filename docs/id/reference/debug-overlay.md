---
description: Referensi overlay debug elastixbend yang hanya-baca untuk menunjukkan pull, velocity, dan phase saat pengembangan.
---

# Overlay debug

Panel kecil hanya-baca yang menunjukkan `pull`, `velocity`, dan `phase` selama Anda
mengembangkan. Panel ini berada di entry point-nya sendiri, sehingga mengimpor core tidak pernah
menariknya masuk ke dalam bundle produksi.

```ts
import { createBend } from "elastixbend";

const bend = createBend(element, { preset: "edge" });

if (import.meta.env.DEV) {
  const { attachDebugOverlay } = await import("elastixbend/debug");
  const overlay = attachDebugOverlay(bend);

  // later
  overlay.destroy();
}
```

Import dinamis adalah bagian penting dalam bundler: build produksi tidak pernah
perlu mengunduh modulnya. Jika pengaturan Anda tidak mendukung import bersyarat,
beri guard pada panggilan itu sebagai gantinya.

## API

```ts
function attachDebugOverlay(
  bend: BendInstance,
  options?: { container?: HTMLElement; label?: string },
): DebugOverlay;

interface DebugOverlay {
  destroy(): void;
}
```

| Opsi | Default | Arti |
|---|---|---|
| `container` | `document.body` | Di mana panel ditambahkan |
| `label` | `"elastixbend"` | Teks di atas tiga nilai |

`destroy()` membatalkan langganan dan menghapus panel. Memanggilnya di server, atau
tanpa DOM, adalah no-op.

## Yang tidak dilakukannya

Overlay membaca snapshot instans dan menulis teks DOM-nya sendiri. Overlay tidak pernah
membaca posisi scroll, tidak pernah menulis posisi scroll, tidak pernah memanggil `preventDefault`, dan tidak pernah menyentuh
style elemen yang dibengkokkan. Nilai-nilainya sama dengan yang dilihat listener `subscribe`,
sehingga overlay tidak dapat mengubah gerakan yang sedang ditunjukkannya.

`velocity` dinyatakan dalam piksel per detik dan hanya terupdate saat instans
berjalan. `phase` bernilai `idle`, `pulling`, atau `settling`.

## Selanjutnya

- [Instans & state](/id/reference/instance)
- [Pengukuran perangkat](/id/guide/device-measurement)
