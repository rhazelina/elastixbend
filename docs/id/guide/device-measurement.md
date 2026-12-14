---
description: Protokol pengukuran device untuk mengumpulkan data frame yang sebanding di hardware nyata.
status: reworking
statusNote: "Pengukuran iOS Safari masih kosong, jadi tabel device belum lengkap."
---

# Protokol pengukuran device

Angka-angka di README berasal dari Chromium headless di satu mesin Linux.
Angka-angka ini berguna untuk pemeriksaan regresi, bukan untuk klaim tentang
ponsel nyata. Halaman ini mendefinisikan cara mengumpulkan data yang sebanding
di hardware. Baru satu hasil device yang terpublikasi sejauh ini (Pixel 10,
Android Chromium, di tabel di akhir); baris iOS Safari dan Android low-end
masih pending. Runbook di bawah menyiapkan sesi yang dapat mengisinya tanpa
mengubah protokolnya.

## Siapkan halamannya

Jalankan playground di jaringan yang sama dengan ponsel.

```bash
npm run dev -- --host 0.0.0.0
```

Buka `http://<your-machine-ip>:5173/` di device. Gunakan `?bare=1` untuk
menyembunyikan readout dan kontrol, lalu aktifkan remote debugging.

- **iOS Safari**: di Mac, aktifkan menu Develop, lalu Safari, Develop, iPhone
  Anda, Show Page Inspector.
- **Android Chrome**: sambungkan melalui USB, buka `chrome://inspect`, dan
  inspeksi tab playground.

Pertahankan halaman yang sama, preset yang sama, dan opsi yang sama di semua
device. Catat semuanya di tabel di bawah ini.

## Harness otomatis

`measure/harness.mjs` menggerakkan script sisi browser yang tidak memerlukan
CDP. Script ini membaca waktu frame dengan `performance.now()` dan
`requestAnimationFrame`, dan membaca state loop dari
`window.__bendDebug.activeTaskCount()` di playground.

```bash
# Baseline on one machine, with Chromium-only layout and style counters
npm run bench -- --version <version> --device local --cdp --samples 3

# Safari engine on a laptop, as a stand-in for the real device
npm run bench -- --version <version> --device local --browser webkit --pages edge

# A phone served from your machine over the LAN
npm run bench -- --version <version> --device android-low \
  --base http://192.168.1.4:5173 --cdp
```

Flag yang berguna: `--browser chromium|firefox|webkit`, `--pages edge,drag`,
`--samples`, `--count`, `--interval`, `--version`, `--device`, dan `--cdp`.
`--cdp` hanya untuk Chromium. Setiap run menulis satu file ke
`measure/results/<version>/<device>-<browser>-<page>.json`. Direktori itu
di-gitignore agar run eksplorasi tidak masuk ke repository secara tidak sengaja.

Untuk iOS Safari, Playwright tidak dapat menggerakkan browser ponsel. Buka
halaman di remote inspector, tempel isi `measure/browser-harness.js` ke
console, lalu jalankan:

```js
copy(JSON.stringify(
  await __bendBenchEnvelope({
    version: "<version>", device: "iphone-13", browser: "webkit", page: "edge"
  }),
  null,
  2
));
```

Simpan teks yang disalin ke `measure/results/<version>/iphone-13-webkit-edge.json`.
Envelope ini memiliki bentuk yang sama seperti file otomatis, jadi script
perbandingan memperlakukan kedua sumber secara sama.

Periksa metadata sebelum menyimpan. Field `device`, `browser`, dan `mode`
harus cocok dengan mesin yang menghasilkan `userAgent`. Label yang menyebut
`iphone-13` dengan `userAgent` Android Chrome tidak dapat digunakan sebagai
bukti iOS, dan label yang menyebut `touch` bukan gestur jari native. Perbaiki
envelope atau jalankan ulang, alih-alih memperbaiki label setelah kejadian.

## Membandingkan versi

```bash
npm run bench:compare -- measure/results/<older-version> measure/results/<version>
```

Hasil dicocokkan berdasarkan device, browser, dan halaman. Waktu frame, FPS,
frame drop, dan proses loop kembali diam dapat dibandingkan secara langsung.
Counter layout, style recalc, dan script hanya muncul untuk run yang ditangkap
dengan `--cdp`; perbandingan mencetak `missing` di sisi lain alih-alih
memperlakukannya sebagai nol. Inilah cara memeriksa apakah perubahan style
recalc dari 0.1.2 bertahan di hardware.

## Apa yang harus dicatat

| Field | Cara membacanya |
|---|---|
| Device dan OS | Model, versi OS |
| Browser dan engine | Misalnya Safari 18 WebKit atau Chrome Android Blink |
| Preset dan opsi | Preset, axis, resistance, pegas, `max` |
| Gestur | Takik wheel, atau jumlah dan durasi gerakan touch |
| Frame p50 | Waktu frame median selama gestur, dalam ms |
| Frame p95 | Waktu frame persentil ke-95, dalam ms |
| FPS median | `1000 / p50`, frame rate yang disarankan oleh frame tipikal |
| FPS p95 | `1000 / p95`, frame rate dari lima persen frame paling lambat |
| Frame di atas 32 ms | Jumlah selama jendela yang sama, kira-kira frame di bawah 30 FPS |
| Frame di atas 50 ms | Jumlah frame panjang, kira-kira frame di bawah 20 FPS |
| Rasio drop | Frame di atas 32 ms dibagi semua frame yang disampel |
| Layout dan style recalc | Dari panel Performance browser, atau dari `--cdp` di Chromium. Tidak tersedia di WebKit dan Firefox, jadi catat sebagai missing di sana |
| Script | Panel yang sama, atau dari `--cdp` di Chromium |
| Loop kembali diam | Frame dari release sampai `activeTaskCount()` mencapai nol |
| Penulisan scroll | Harus nol. Periksa bahwa `scrollTop` dan `scrollLeft` tidak tersentuh |
| Console | Peringatan `[elastixbend]` apa pun dari `debug: true` |

Playground mengekspos `window.__bendDebug.activeTaskCount()` di setiap demo.
Baca dari console setelah release untuk memastikan loop berhenti.

## Gestur yang disarankan

Gunakan input yang sama di setiap device:

1. Satu takik wheel 240 px di tepi atas, atau satu tarikan jari sekitar 200 px.
2. Ledakan 24 event, satu event setiap 16 ms, untuk memeriksa independensi
   kadens event.
3. Release flick untuk memeriksa kecepatan bawaan.
4. Tunggu diam selama lima detik untuk memastikan tidak ada frame yang tertunda.

Catat tiga run per gestur dan gunakan median. Frame pertama yang dingin
berperilaku berbeda dari frame yang sudah hangat, jadi catat apakah run
tersebut dingin.

## Runbook sesi

Ada dua jalur, dan satu run hanya boleh masuk ke salah satunya:

- **Envelope otomatis**: input sintetis lewat `measure/browser-harness.js`.
  Dapat dibandingkan antar-device. Hasil `mode: touch` di jalur ini adalah
  sentuhan sintetis yang dikirim dari konsol, bukan gestur jari asli.
- **Gestur manual asli**: jari di device fisik, direkam secara langsung.
  Bernilai sebagai bukti rasa, tetapi tidak pernah dilabeli sebagai data
  otomatis.

Sebelum setiap sesi, di setiap device:

1. Isi daya di atas 50% (atau biarkan device tercolok). Matikan Low Power Mode
   atau battery saver, tetapkan kecerahan layar, dan tutup aplikasi latar
   sebisa mungkin.
2. Pertahankan device di LAN yang sama dengan mesin yang menyajikan playground.
3. Catat model device, versi OS, dan versi browser yang persis terlebih dulu.
4. Beri device waktu istirahat di antara run agar panas tidak menjadi variabel,
   dan catat apakah run tersebut dingin atau hangat.

Khusus iOS Safari:

1. Di Mac, aktifkan menu Develop, sambungkan iPhone via USB, percayai komputer,
   lalu buka Safari, Develop, iPhone Anda, Show Page Inspector.
2. Safari memblokir paste di konsolnya sampai Anda mengetik `allow pasting`.
   Lakukan itu sebelum menempel `measure/browser-harness.js`.
3. Isi metadata envelope dari device yang sebenarnya. Bila `copy()` tidak
   tersedia di konsol itu, pakai `console.log(JSON.stringify(..., null, 2))`
   dan salin teks yang tercetak keluar dari inspector.
4. Sebelum menyimpan, pastikan `userAgent` mengandung iPhone dan Safari. Lalu
   biarkan validator memeriksa file yang disimpan (di bawah) sebelum boleh
   dipublikasikan.

Khusus Android low-end:

1. Kelas targetnya adalah device entry-level dengan RAM paling banyak 4 GB.
   Device apa pun di kelas itu sah, asalkan model persisnya dicatat.
2. Inspeksi tab lewat USB (`chrome://inspect`) atau sajikan base URL LAN.
   Catat counter layout dan script sebagai hilang kecuali memang ada sesi CDP
   yang benar-benar menangkapnya di browser ini.

Menerbitkan baris yang sudah terisi:

```bash
npm run bench:validate -- measure/results/<version>
```

1. Perbaiki atau jalankan ulang apa pun yang ditolak validator. Jangan pernah
   membetulkan label agar cocok dengan file setelah kejadiannya.
2. Salin JSON mentah yang dipilih ke `docs/public/benchmarks/<version>/`,
   mengikuti file Pixel 10 yang sudah terpublikasi di sana.
3. Isi baris hasil dari blok `summary`, tautkan JSON mentahnya di sebelahnya,
   dan perbarui `statusNote` frontmatter hanya setelah baris iOS benar-benar
   terisi.

## Aproksimasi low-end

Throttling CPU Chrome DevTools pada 4x atau 6x berguna untuk pemeriksaan awal,
tetapi bukan pengganti device Android low-end. Throttling memperlambat script
tanpa memodelkan latensi touch, tekanan compositor, atau pipeline scroll
Safari. Beri label angka hasil throttling secara terpisah dari angka yang
diukur.

## Hasil

| Device | Browser | Preset | p50 ms | p95 ms | FPS med | FPS p95 | Di atas 32 | Di atas 50 | Rasio drop | Loop kembali diam | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Belum diukur | iOS Safari | edge | | | | | | | | | Tertunda |
| Belum diukur | iOS Safari | drag | | | | | | | | | Tertunda |
| Pixel 10, Android 16 | Chrome 155 | edge, touch sintetis | 10 | 10.1 | 100 | 99.01 | 0 | 0 | 0 | 476 | 1 sampel, [JSON mentah](/benchmarks/0.5.0/pixel-10-chromium-edge.json) |
| Belum diukur | Android Chrome, low end | drag | | | | | | | | | Tertunda |

Isi tabel ini hanya dengan data yang dikumpulkan menggunakan protokol di atas.
Ambil nilai dari blok `summary` file JSON, bukan dari satu run, dan tulis versi
yang diukur di kolom status. Saat baris terisi, tautkan file JSON mentah atau
rekaman di sampingnya.

Baris Pixel 10 adalah satu run dengan event touch sintetis yang dikirim dari
console browser. Ini adalah sinyal Android Chromium, bukan gestur jari native
dan bukan pengukuran iOS Safari. Baris ini disertakan untuk menunjukkan
formatnya, bukan untuk menutup gerbang rilis 1.0.0.

Run headless berguna untuk regresi tetapi tidak boleh disalin ke baris-baris ini.
