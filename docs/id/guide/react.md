---
description: Gunakan binding React elastixbend tanpa pernah mengekspos tarikan melalui re-render.
---

# React

Binding-nya berada di entry point terpisah agar inti tetap bebas framework:

```tsx
import { Bend, useBend, useBendPhase, useBendRef } from "elastixbend/react";
```

React adalah peer dependency opsional. Binding ini tidak pernah mengekspos
tarikan melalui `useState`; re-render React 60 Hz adalah biaya persis yang
ingin dihindari library ini.

## `<Bend>`

```tsx
<Bend preset="edge" className="stage">
  <Content />
</Bend>
```

`<Bend>` me-render wrapper `<div>` di sekeliling children-nya, membuat instance
saat mount, dan menghancurkannya saat unmount.

| Prop | Tipe | Catatan |
|---|---|---|
| `children` | `ReactNode` | Wajib |
| `className` | `string` | Diterapkan ke wrapper |
| `style` | `React.CSSProperties` | Diterapkan ke wrapper |
| `onStateChange` | `(state: BendState) => void` | Dipanggil setiap frame tarikan berubah |
| …`BendOptions` | | Setiap opsi dari [referensi opsi](/id/reference/options) |

Opsi dibaca sekali saat mount. Mengubahnya kemudian **tidak** akan me-remount
instance. Jika Anda memerlukan konfigurasi yang berbeda, lakukan remount
dengan `key`:

```tsx
<Bend key={preset} preset={preset}>
  <Content />
</Bend>
```

Wrapper adalah elemen yang bergerak. Jauhkan children `position: fixed` di
luar wrapper, atau gunakan `render="cssVar"`.

## Hooks

### `useBend()`

Mengembalikan `BendInstance` terdekat, atau `null` di luar `<Bend>`. Gunakan
untuk panggilan imperatif:

```tsx
function SettleButton() {
  const bend = useBend();
  return <button onClick={() => bend?.settle()}>Settle</button>;
}
```

### `useBendPhase()`

Mengembalikan `Phase` saat ini dan melakukan re-render **hanya** saat fase
berubah. Gunakan untuk class atau atribut, jangan pernah untuk nilai tarikan.

```tsx
function Status() {
  const phase = useBendPhase();
  return <span data-phase={phase} />;
}
```

### `useBendRef()`

Mengembalikan ref mutable yang `current`-nya diperbarui setiap frame, dan
tidak pernah menyebabkan render. Baca di dalam `requestAnimationFrame`,
effect, atau ticker eksternal:

```tsx
function Readout() {
  const bend = useBendRef();

  useEffect(() => {
    let id = 0;
    const tick = () => {
      console.log(bend.current.pull);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [bend]);

  return null;
}
```

Jangan membaca `ref.current` saat render dan berharap mendapat pembaruan;
nilai itu sengaja berada di luar siklus render React.

## SSR

`<Bend>` me-render wrapper-nya di server dan memulai efeknya di `useEffect`,
jadi tidak ada API browser yang disentuh selama render server. Modul intinya
aman untuk diimpor, dan memanggil `createBend` tanpa `window` atau `document`
akan mengembalikan instance inert dengan state idle. Bentuknya tetap sama,
jadi `useBendRef` memiliki objek untuk disimpan selama hidrasi.

### Next.js App Router

Batasnya berada di client component. Jauhkan binding dari halaman server dan
render bagian interaktifnya sebagai child.

```tsx
// app/page.tsx  (server component)
import { Stage } from "./stage";

export default function Page() {
  return (
    <main>
      <h1>Elastic stage</h1>
      <Stage />
    </main>
  );
}
```

```tsx
// app/stage.tsx  (client component)
"use client";

import { Bend } from "elastixbend/react";

export function Stage() {
  return (
    <Bend preset="edge" className="stage">
      <Content />
    </Bend>
  );
}
```

Baris `"use client"` diperlukan karena `<Bend>` menggunakan `useRef` dan
`useEffect`. Render server hanya menghasilkan wrapper `<div>`, jadi hidrasi
cocok pada pass pertama. Instance dibuat setelah hidrasi, di dalam mount
effect.

Jangan memanggil `createBend` di scope modul atau di server component. Jika
modul bersama mungkin dievaluasi di kedua sisi, biarkan guard melakukan
tugasnya dan buat ulang instance di dalam effect setelah elemennya ada.

### StrictMode

React 19 menjalankan mount effect dua kali dalam mode pengembangan. `<Bend>`
membuat instance, menghancurkannya di cleanup, lalu membuat yang baru.
Children menerima instance yang aktif karena nilai context diperbarui dari
effect kedua. Unit test mencakup jalur ini, termasuk cleanup saat unmount.
