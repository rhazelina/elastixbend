---
description: Tambahkan elastixbend ke halaman Next.js App Router dengan batas klien yang benar.
---

# Next.js App Router

Jaga komponen server bebas dari binding. `<Bend>` menggunakan `useRef` dan
`useEffect`, jadi komponen itu berada di komponen klien. Server hanya merender
wrapper `<div>`-nya, yang terhidrasi tanpa mismatch.

## Kode

```tsx
// app/page.tsx, server component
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
// app/stage.tsx, client component
"use client";

import { Bend, useBendPhase } from "elastixbend/react";

export function Stage() {
  return (
    <Bend preset="edge" className="stage">
      <Content />
    </Bend>
  );
}

function Content() {
  return <span data-phase={useBendPhase()}>Scroll to the edge</span>;
}
```

`useBendPhase` hanya melakukan re-render ketika fase berubah. Untuk tarikan itu
sendiri, gunakan `useBendRef` di dalam callback frame dan jauhkan dari state React.

## Opsi dan remounting

Opsi dibaca sekali, saat mount. Berikan `<Bend>` sebuah `key` ketika breakpoint
atau pengaturan pengguna mengubah konfigurasi:

```tsx
<Bend key={preset} preset={preset} />
```

## Terverifikasi

Dua tes mencakup batas ini:

- Tes lingkungan Node memanggil `renderToString` pada `<Bend>` dan memeriksa bahwa
  wrapper dan children dirender tanpa transform atau API browser.
- Tes jsdom memasang `<Bend>` di bawah `StrictMode`, mengirim event wheel, dan
  memeriksa bahwa children memegang instance aktif yang tarikannya berubah.
  Tes ini juga memeriksa bahwa unmount memulihkan gaya target.

Penjelasan lengkapnya ada di [panduan React](/id/guide/react#ssr).

## Selanjutnya

- [React tanpa re-render](/id/how-to/react-without-re-renders)
- [Keterbatasan](/id/guide/limitations)
