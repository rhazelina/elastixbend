---
pageClass: how-to
description: Baca tarikan langsung dari React tanpa render ulang pada setiap frame.
---

# Baca tarikan dari React tanpa render ulang

Binding React mengekspos phase dan ref yang dapat diubah. Binding ini sengaja tidak
mengekspos tarikan melalui `useState`.

## Tujuan

Komponen yang mengubah kelas CSS saat phase berubah, dan tampilan pembacaan yang
menunjukkan tarikan langsung tanpa 60 render per detik.

## Langkah

1. Impor dari subpath React.

   ```tsx
   import { Bend, useBendPhase, useBendRef } from "elastixbend/react";
   import { useEffect } from "react";
   ```

2. Bungkus konten yang ingin Anda pindahkan.

   ```tsx
   export function Stage() {
     return (
       <Bend preset="edge" className="stage">
         <Content />
         <Status />
         <Readout />
       </Bend>
     );
   }
   ```

3. Gunakan phase untuk state visual.

   ```tsx
   function Status() {
     const phase = useBendPhase();
     return <span data-phase={phase}>{phase}</span>;
   }
   ```

4. Baca tarikan di dalam loop frame.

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

## Hasil

`useBendPhase` melakukan render ulang hanya ketika phase berubah. `useBendRef` tidak pernah
melakukan render ulang; nilai `current`-nya diperbarui setiap frame dengan tarikan langsung, kecepatan,
dan phase.

## Catatan

Jangan membaca `ref.current` selama render dan mengharapkan nilainya terupdate. Nilai itu berada di luar
siklus render React. Jika Anda perlu mengubah opsi, remount `<Bend>` dengan
`key` yang berbeda, karena opsi instans tidak dapat diubah.

## Selanjutnya

- [Baca panduan React lengkap](/id/guide/react)
- [Gunakan `cssVar` dengan transform yang sudah ada](/id/reference/renderers)
