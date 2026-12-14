---
description: Browser dan runtime yang diverifikasi CI, serta arti kata terverifikasi di sini.
---

# Dukungan browser

## Terverifikasi di CI

| Lingkungan | Cakupan | Status |
|---|---|---|
| Chromium (terkini) | Seluruh e2e: edge, drag, horizontal, embed, i18n, siap pakai, interop, scroll indicator | Diverifikasi di setiap push dan pull request |
| Firefox (terkini) | Rangkaian e2e yang sama | Diverifikasi di setiap push dan pull request |
| WebKit (terkini) | Rangkaian e2e yang sama | Diverifikasi di setiap push dan pull request |
| Node 18 hingga 24 | Export paket, impor aman di server, build, permukaan tipe | Diverifikasi di setiap push dan pull request |

CI memasang Chromium, Firefox, dan WebKit beserta dependensi sistemnya, lalu
menjalankan ketiga proyek dengan `E2E_ALL_BROWSERS=1`. Job yang sama menjalankan
`npm run verify`, yang mencakup unit test, pengecekan tipe, build, bentuk paket,
dan anggaran ukuran bundle.

## Kebutuhan runtime

- Node `>=18 <25` untuk mengembangkan paket.
- React `>=18` adalah peer dependency opsional. Inti tidak punya dependensi
  runtime; React hanya diimpor lewat `elastixbend/react`.
- Hanya ES module. Tidak ada entry `require` CommonJS.
- Tidak ada polyfill yang dikirimkan. Inti memakai listener pasif,
  `requestAnimationFrame`, dan transform CSS. `ResizeObserver` dan
  `IntersectionObserver` dipakai oleh tampilan demo docs, bukan oleh loop inti
  library.

## Arti terverifikasi bukanlah segalanya

CI menjalankan engine headless di Linux. Itu tidak sama dengan menguji di
perangkat yang dipegang pengguna. Satu-satunya hasil perangkat yang dipublikasikan
adalah satu kali pengukuran Pixel 10 Chromium dengan sentuhan sintetis, yang
dicatat sebagai sinyal arah di
[panduan pengukuran perangkat](/id/guide/device-measurement). Baris iOS Safari dan
Android low-end di sana masih belum diukur, dan halaman ini tidak mengklaim
sebaliknya.

## Hal yang perlu diketahui

- Test e2e horizontal WebKit dahulu pernah tidak stabil. Kini test itu menunggu
  frame pertama dan mengirim sederetan event roda singkat; lihat entri 0.5.0 di
  `CHANGELOG.md`.
- Browser tanpa `ResizeObserver` atau `IntersectionObserver` tetap bisa menjalankan
  inti library. Observer itu hanya menggerakkan wordmark docs dan tampilan demo.
- `prefers-reduced-motion` dihormati oleh loop library maupun panggung langsung
  di dokumentasi.

## Melaporkan masalah

Buka isu dengan menyertakan nama dan versi browser, sistem operasi, preset, dan
gesturnya. Tautan ke konfigurasi playground yang sudah diatur adalah cara tercepat
untuk mereproduksi: nilai slider dikodekan di URL halaman, sehingga tautan yang
dibagikan mereproduksi pengaturan yang persis sama.
