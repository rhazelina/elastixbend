# Contributing

Thanks for helping improve elastixbend. By participating you agree to follow
the [Code of Conduct](CODE_OF_CONDUCT.md). This file covers how to work on the
repository, not how to use the library. For the public contract, read
[SPEC.md](SPEC.md). For the reasoning behind decisions that are easy to
second-guess, read [DECISIONS.md](DECISIONS.md). When a page and the spec
disagree, the spec wins.

## The rules you cannot negotiate

These are invariants, not defaults. A change that breaks one is a bug, even if
it makes an individual demo look better.

- Never call `preventDefault` on `wheel`, `touchstart`, `touchmove`, `touchend`,
  or `pointerdown`. Input listeners are registered `{ passive: true }`.
- Never write scroll position. No `scrollTo`, `scrollBy`, `scrollIntoView`, or
  assignment to `scrollTop` and `scrollLeft`.
- `touch-action` belongs to the page's stylesheet. The library may set and
  restore it only when the caller opts into `autoTouchAction: true`.
- `overscroll-behavior` is always the page's. The library never writes it.
- Zero runtime dependencies. React is an optional peer for `elastixbend/react`.
- `prefers-reduced-motion: reduce` makes the effect inert, not slower.
- The frame loop stops when nothing is moving.
- Core stays below 5 kB brotli. The React binding plus core stays below 5 kB
  brotli, and the binding alone below 1.5 kB gzip.

The non-goals in `SPEC.md` section 10 are out of scope for a pull request:
smooth scrolling, a Lenis adapter, custom presets from outside the package,
CommonJS, and pre-2020 browsers. Open an issue to discuss one rather than
shipping it in a patch.

## Set up the workspace

Use Node 22 or 24 for development. The published package declares `>=18`, but
the local tooling and CI do not test against Node 18. Use the npm version in
`packageManager` from `package.json`.

```bash
npm ci
npm run dev        # playground at :5173
```

The docs site shares the root package and lock file. VitePress is a dev
dependency, so it never enters the published package:

```bash
npm run docs:dev
npm run docs:build
```

Playwright installs Chromium by default. Firefox and WebKit need system
libraries:

```bash
npx playwright install --with-deps chromium firefox webkit
```

The CI workflow already does this and runs all three browsers. Locally, add
`E2E_ALL_BROWSERS=1` to opt in.

## Working on a change

Branch from `main` and keep one topic per pull request. Commit subjects are
short imperative sentences, with a lowercase first word, matching the existing
history:

```text
Add gesture ownership between bands
Fix stale warning text in the drag guide
```

Language rules matter for review:

- Docs, README, CHANGELOG, SPEC, and DECISIONS are written in English.
- Playground copy is written in Indonesian.
- This guide is available in English and Indonesian. Keep the two sections in
  sync when you edit one of them.
- Do not use em dashes in prose. Use a comma, a colon, a semicolon, or a
  parenthetical instead.
- No Tailwind. No React migration of the docs site. VitePress stays.

Do not commit generated output: `dist`, `playground-dist`, `test-results`,
`docs/.vitepress/dist`, or `measure/results` are ignored on purpose.

### What maintainers look for

This project is maintained part time. A maintainer aims to acknowledge an
issue or pull request within seven days. If there is no reply by then, a ping in
the thread is welcome.

Contributions are welcome in several forms:

- Bug reports with a minimal reproduction
- Tests for a contract that is not covered yet
- Docs fixes, how-to pages, and copy-paste recipes
- Browser-specific behaviour reports, especially from iOS Safari and low-end
  Android devices
- Code changes that keep the invariants and the size budgets intact

Open an issue before a large pull request. That avoids spending time on a change
that conflicts with the non-goals in `SPEC.md`. If a request does not fit, a
maintainer will thank you, explain why, and point to the relevant documentation
rather than leaving the thread open indefinitely.

## Before you open a pull request

Everything below must pass. `verify` already includes lint, typecheck, unit
tests, build, the package audit, both size gates, the docs build, and the docs
link check.

```bash
npm run verify
npm run test:e2e
E2E_ALL_BROWSERS=1 npm run test:e2e
npm pack --dry-run
```

If a change affects motion, run the benchmark harness as well and include the
result in the pull request description:

```bash
npm run bench -- --version local --device local --cdp --samples 3
npm run bench -- --version local --device local --browser webkit --pages edge
```

The harness guide in `docs/guide/device-measurement.md` explains how to collect
data from a real phone and compare versions. Do not claim device performance
from headless numbers alone.

## Where tests go and how to write them

Unit tests live in `test/` and run under Vitest. The default environment is
jsdom. An SSR test uses a file-level `// @vitest-environment node` comment so
an accidental browser global read fails loudly.

End-to-end tests live in `e2e/` and use Playwright. Always open a page through
the helper:

```ts
import { open } from "./helpers";

await open(page, "/edge.html");
```

`open()` brings the page to the front and waits for `data-bend-ready`. Without
it, headless WebKit and Firefox can throttle `requestAnimationFrame` and the
test sees a gesture land before the listeners exist. The suite runs with one
worker for the same reason.

Playground pages accept two query flags used by the measurement scripts:
`?bare=1` hides the readout and controls, and `?off=1` skips creating the
instance for a baseline row.

Visual regression and composited layer size are not automated. The layer API
emits no events in headless Chromium, which `measure/layer-probe.mjs` records.
For changes to painting, follow the manual DevTools Layers check and document
what you observed rather than inventing an assertion.

## Adding a feature

Order matters. It keeps the contract, the reasoning, the code, and the docs
from drifting apart.

1. Update `SPEC.md` first if the public contract changes.
2. Add an entry to `DECISIONS.md` if there is a tradeoff, an exception, or a
   rejected alternative worth remembering.
3. Implement the code and its tests.
4. Add an entry under `[Unreleased]` in `CHANGELOG.md`.
5. Write the docs. A how-to or a recipe comes first, then the guide and the
   reference page.

Feature-specific rules:

- The React binding never uses `useState(pull)`. Use `useBend`, `useBendPhase`,
  and `useBendRef`. A 60 Hz React render is the cost this library exists to
  avoid.
- If a change exceeds a size budget, stop and report it. Raise the limit only
  in an explicit decision with the new measurement, as in D23.
- A new subpath needs an entry in `tsup.config.ts`, `exports` and
  `typesVersions` in `package.json`, and a docs reference page. The audit in
  `npm run lint:package` will catch a half-wired entry point.
- New warnings should name the element and point at the fix. Warnings are
  shortened when the bundle is close to its limit.

## Issues and feedback

Use the three GitHub issue forms:

- **Bug report** for a broken contract, with version, preset, browser, and a
  minimal reproduction.
- **Feature request** for a new capability, described as a use case first and
  an API sketch second.
- **Show your use case** for where the library ships. This is the strongest
  signal for what gets built next.

Do not report a vulnerability in a public issue. See
[SECURITY.md](SECURITY.md) for private reporting and supported versions.

## Releasing

This section is for maintainers. Contributors do not publish.

1. Bump `version` in `package.json`, close `[Unreleased]` in `CHANGELOG.md`
   with a date, and set `SPEC.md` to the same version.
2. Commit, then tag that commit as `vX.Y.Z`.
3. Publish a GitHub Release from the tag. `publish.yml` checks that the tag
   matches `package.json`, runs `verify`, and publishes with provenance.
4. Confirm `npm view elastixbend dist-tags` and the attestation URL on the
   published version.

Trusted Publishing uses GitHub Actions OIDC. There is no long-lived npm token
in the repository. Do not run `npm publish` from a laptop, because that path
does not produce the provenance the workflow is configured to emit.

## License

By contributing you agree that your work is licensed under the BSD 3-Clause
License, the same terms as the rest of the repository.

---

# Kontribusi

Terima kasih sudah membantu mengembangkan elastixbend. Sebelum berpartisipasi,
baca [Code of Conduct](CODE_OF_CONDUCT.md) yang tersedia dalam bahasa Inggris
dan ringkasan Bahasa Indonesia. Berkas ini menjelaskan
cara bekerja di repositori, bukan cara memakai library. Untuk kontrak publik,
baca [SPEC.md](SPEC.md). Untuk alasan di balik keputusan yang mudah
disalahpahami, baca [DECISIONS.md](DECISIONS.md). Jika ada halaman yang
bertentangan dengan spesifikasi, spesifikasi yang menang.

## Aturan yang tidak bisa ditawar

Ini adalah invariant, bukan pengaturan yang bisa diubah. Perubahan yang
melanggarnya adalah bug, walaupun hasilnya terlihat lebih bagus pada satu demo.

- Jangan pernah memanggil `preventDefault` pada `wheel`, `touchstart`,
  `touchmove`, `touchend`, atau `pointerdown`. Semua listener input dipasang
  dengan `{ passive: true }`.
- Jangan pernah menulis posisi scroll. Tidak ada `scrollTo`, `scrollBy`,
  `scrollIntoView`, atau penugasan pada `scrollTop` dan `scrollLeft`.
- `touch-action` menjadi milik stylesheet halaman. Library boleh memasang dan
  mengembalikannya hanya jika pemanggil memilih `autoTouchAction: true`.
- `overscroll-behavior` selalu menjadi milik halaman. Library tidak pernah
  menulisnya.
- Nol dependensi runtime. React adalah peer opsional untuk `elastixbend/react`.
- `prefers-reduced-motion: reduce` membuat efek menjadi inert, bukan lebih
  lambat.
- Loop frame berhenti saat tidak ada yang bergerak.
- Core tetap di bawah 5 kB brotli. Binding React plus core tetap di bawah 5 kB
  brotli, dan binding saja di bawah 1,5 kB gzip.

Non-goal di `SPEC.md` bagian 10 berada di luar cakupan pull request: smooth
scrolling, adapter Lenis, preset kustom dari luar paket, CommonJS, dan browser
sebelum 2020. Buka issue untuk mendiskusikannya, jangan mengirimkannya lewat
patch.

## Menyiapkan workspace

Gunakan Node 22 atau 24 untuk pengembangan. Paket yang diterbitkan menyatakan
`>=18`, tetapi alat lokal dan CI tidak menguji Node 18. Gunakan versi npm yang
tercantum di `packageManager` pada `package.json`.

```bash
npm ci
npm run dev        # playground di :5173
```

Situs docs memakai package dan lock file yang sama dengan root. VitePress adalah
dev dependency, jadi tidak pernah masuk paket yang diterbitkan:

```bash
npm run docs:dev
npm run docs:build
```

Playwright memasang Chromium secara default. Firefox dan WebKit membutuhkan
pustaka sistem:

```bash
npx playwright install --with-deps chromium firefox webkit
```

Workflow CI sudah melakukan ini dan menjalankan ketiga browser. Secara lokal,
tambahkan `E2E_ALL_BROWSERS=1` untuk mengikutinya.

## Bekerja pada sebuah perubahan

Buat branch dari `main` dan cukup satu topik per pull request. Subjek commit
adalah kalimat perintah singkat dengan huruf pertama huruf kecil, mengikuti
riwayat yang ada:

```text
Add gesture ownership between bands
Fix stale warning text in the drag guide
```

Aturan bahasa perlu diperhatikan saat review:

- Docs, README, CHANGELOG, SPEC, dan DECISIONS ditulis dalam bahasa Inggris.
- Teks playground ditulis dalam bahasa Indonesia.
- Panduan ini tersedia dalam bahasa Inggris dan Indonesia. Jaga keduanya tetap
  sinkron jika kamu mengubah salah satu bagian.
- Jangan memakai em dash dalam prosa. Gunakan koma, titik dua, titik koma, atau
  kurungan.
- Tanpa Tailwind. Tanpa migrasi docs ke React. VitePress tetap dipakai.

Jangan meng-commit hasil build: `dist`, `playground-dist`, `test-results`,
`docs/.vitepress/dist`, dan `measure/results` sengaja diabaikan.

### Yang diperhatikan maintainer

Proyek ini dikelola secara paruh waktu. Maintainer berusaha merespons issue atau
pull request dalam tujuh hari. Jika belum ada balasan setelah itu, menandai
utasnya kembali dipersilakan.

Kontribusi diterima dalam beberapa bentuk:

- Laporan bug dengan repro minimal
- Test untuk kontrak yang belum tercakup
- Perbaikan docs, how-to, dan resep siap pakai
- Laporan perilaku khusus browser, terutama iOS Safari dan Android low-end
- Perubahan kode yang menjaga invariant dan batas ukuran

Buka issue lebih dulu untuk pull request besar. Ini menghindarkan waktu terbuang
pada perubahan yang bertentangan dengan non-goal di `SPEC.md`. Jika permintaan
tidak cocok, maintainer akan berterima kasih, menjelaskan alasannya, dan
menunjukkan dokumentasi yang relevan, bukan membiarkan utas menggantung.

## Sebelum membuka pull request

Semua perintah berikut harus lulus. `verify` sudah mencakup lint, typecheck,
unit test, build, audit paket, kedua batas ukuran, build docs, dan pengecekan
tautan docs.

```bash
npm run verify
npm run test:e2e
E2E_ALL_BROWSERS=1 npm run test:e2e
npm pack --dry-run
```

Jika perubahan menyangkut gerakan, jalankan juga benchmark dan sertakan
hasilnya di deskripsi pull request:

```bash
npm run bench -- --version local --device local --cdp --samples 3
npm run bench -- --version local --device local --browser webkit --pages edge
```

Panduan benchmark di `docs/guide/device-measurement.md` menjelaskan cara
mengumpulkan data dari ponsel nyata dan membandingkan versi. Jangan mengklaim
performa perangkat dari angka headless saja.

## Letak test dan cara menulisnya

Unit test berada di `test/` dan dijalankan dengan Vitest. Environment bawaan
adalah jsdom. Test SSR memakai komentar di level berkas
`// @vitest-environment node` supaya pembacaan global browser yang tidak
sengaja langsung gagal.

End-to-end test berada di `e2e/` dan memakai Playwright. Selalu buka halaman
lewat helper:

```ts
import { open } from "./helpers";

await open(page, "/edge.html");
```

`open()` membawa halaman ke depan dan menunggu `data-bend-ready`. Tanpa itu,
WebKit dan Firefox headless bisa mem-throttle `requestAnimationFrame`, sehingga
test mengirim gestur sebelum listener terpasang. Suite dijalankan dengan satu
worker untuk alasan yang sama.

Halaman playground menerima dua query flag yang dipakai skrip pengukuran:
`?bare=1` menyembunyikan readout dan kontrol, sedangkan `?off=1` melewati
pembuatan instance untuk baris baseline.

Visual regression dan ukuran composited layer belum diotomatisasi. API layer
tidak memancarkan event di Chromium headless, seperti yang dicatat
`measure/layer-probe.mjs`. Untuk perubahan pada painting, ikuti pemeriksaan
manual DevTools Layers dan tuliskan apa yang kamu amati, bukan mengarang
assertion.

## Menambah fitur

Urutannya penting. Ini menjaga kontrak, alasan, kode, dan docs tidak melenceng.

1. Perbarui `SPEC.md` lebih dulu jika kontrak publik berubah.
2. Tambahkan entri di `DECISIONS.md` jika ada tradeoff, pengecualian, atau
   alternatif yang ditolak dan perlu diingat.
3. Terapkan kode dan testnya.
4. Tambahkan entri pada bagian `[Unreleased]` di `CHANGELOG.md`.
5. Tulis docs. How-to atau recipe lebih dulu, lalu guide dan halaman reference.

Aturan khusus fitur:

- Binding React tidak pernah memakai `useState(pull)`. Pakai `useBend`,
  `useBendPhase`, dan `useBendRef`. Render React pada 60 Hz adalah biaya yang
  justru dihindari library ini.
- Jika perubahan melewati batas ukuran, berhenti dan laporkan. Naikkan batas
  hanya lewat keputusan eksplisit dengan pengukuran baru, seperti D23.
- Subpath baru butuh entri di `tsup.config.ts`, `exports` dan `typesVersions`
  pada `package.json`, serta halaman reference di docs. Audit pada
  `npm run lint:package` akan menangkap entry point yang setengah tersambung.
- Warning baru sebaiknya menyebut elemen dan arah perbaikannya. Teks warning
  dipendekan ketika bundle mendekati batas.

## Issue dan feedback

Pakai tiga issue form GitHub:

- **Bug report** untuk kontrak yang rusak, dengan versi, preset, browser, dan
  repro minimal.
- **Feature request** untuk kemampuan baru, diawali dari kasus pakai baru lalu
  sketch API.
- **Show your use case** untuk tempat library dipakai. Ini sinyal terkuat untuk
  menentukan apa yang dibangun berikutnya.

Jangan laporkan kerentanan lewat issue publik. Lihat
[SECURITY.md](SECURITY.md) untuk pelaporan private dan versi yang didukung.

## Merilis

Bagian ini untuk maintainer. Kontributor tidak melakukan publish.

1. Naikkan `version` di `package.json`, tutup `[Unreleased]` di `CHANGELOG.md`
   dengan tanggal, dan samakan `SPEC.md` dengan versi itu.
2. Commit, lalu beri tag `vX.Y.Z` pada commit tersebut.
3. Terbitkan GitHub Release dari tag. `publish.yml` memeriksa kecocokan tag
   dengan `package.json`, menjalankan `verify`, lalu publish dengan provenance.
4. Cek `npm view elastixbend dist-tags` dan URL attestation pada versi yang
   terbit.

Trusted Publishing memakai OIDC GitHub Actions. Tidak ada token npm
berumur panjang di repositori. Jangan menjalankan `npm publish` dari laptop,
karena jalur itu tidak menghasilkan provenance yang diharapkan workflow.

## Lisensi

Dengan berkontribusi kamu menyetujui bahwa karyanya dilisensikan di bawah BSD
3-Clause, sama seperti berkas lain di repositori ini.
