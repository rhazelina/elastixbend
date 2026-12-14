---
description: Cara preset surface membuat konten tertinggal di belakang kecepatan scroll lalu menyusul kembali.
---

# Preset surface

`preset: "surface"` membuat konten tertinggal di belakang kecepatan scroll dan kemudian menyusulnya. Preset ini
membaca posisi scroll, bukan event input, sehingga roda mouse, sentuh, keyboard, scrollbar,
dan scroll programmatik semuanya menghasilkan hasil yang sama.

```ts
createBend(el, {
  preset: "surface",
  lagFactor: 0.04,
});
```

## Targetnya

```
pull = clamp(-velocity × lagFactor, -max, +max)
```

- `velocity` adalah kecepatan scroll dalam px/s.
- Kecepatan positif (konten bergerak ke atas halaman) mengcondongkan konten ke nilai **negatif**,
  sehingga tertinggal di belakang arah perjalanan.
- `lagFactor` adalah jumlah detik lag. `0.04` berarti band berperilaku
  seolah berada 40 ms di belakang scroll.

Setelah 240 ms tanpa event scroll, preset berhenti condong dan pegas
mengembalikan band ke nol.

Kecepatan di atas ambang anchor-jump diperlakukan sebagai navigasi, bukan
gestur, dan tidak menghasilkan condongan, sehingga mengklik anchor dalam halaman tidak melempar
konten.

## Menyetel `lagFactor`

| Nilai | Rasa |
|---|---|
| `0.01` – `0.02` | Hampir tidak terlihat; sedikit terasa berbobot |
| `0.04` | Default; terasa tetapi tenang |
| `0.08` – `0.12` | Berat, editorial, mudah berlebihan |

Tarikan tetap di-clamp oleh `max`, sehingga flick cepat tidak dapat melebihi batas tarikan,
tidak peduli seberapa besar `lagFactor`.

## Menggabungkan dengan library smooth-scroll

`surface` adalah preset yang mentoleransi library smooth-scroll, karena membaca
posisi scroll alih-alih event roda mouse. Jika library smooth-scroll memperbarui
posisi pada loop rAF, `surface` cukup mengikutinya.

`edge` adalah kebalikannya: preset ini membaca event roda mouse, sehingga library yang juga mengonsumsinya
akan menggandakan efeknya. Lihat [DECISIONS.md D2](https://github.com/rhazelina/elastixbend/blob/main/DECISIONS.md).

## Catatan penting

- Tidak ada tarikan tepi pada preset ini. Konten tertinggal di belakang scroll di mana pun posisi scroll berada.
- Ambang hold dan jump bersifat internal dan tidak dapat dikonfigurasi. Keduanya adalah
  perilaku, bukan rasa.
- Pada halaman yang tidak melakukan scroll, `surface` tidak memiliki apa pun untuk dibaca dan tetap idle.
