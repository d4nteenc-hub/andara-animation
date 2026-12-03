# 🎬 Andara Animation

Skill Claude untuk bikin **video animasi stickman bernarasi**, mulai dari ide cerita, naskah suara, sampai jadi **MP4 + file JS**.
Bisa **2D** dan **3D**, dan gayanya selalu sama di setiap video.

<p align="center">
  <img src="preview/demo-2d.gif" alt="Demo animasi Andara 2D" width="640">
</p>

| 2D · senja | 3D · malam |
|:---:|:---:|
| ![Preview 2D](preview/preview-2d.jpg) | ![Preview 3D](preview/preview-3d.jpg) |

## ✨ Fitur

- **Gaya terkunci**: tokoh berkulit hitam dengan wajah putih dan baju warna-warni, langit gradasi sinematik, kota berlapis
- **2D dan 3D kualitasnya setara**: satu file `scene.js` dipakai untuk dua-duanya
- **6 tipe tubuh**: pria, wanita, anak cowok, anak cewek, kakek, nenek, plus pilihan baju, rambut, hijab, peci, topi, kacamata, tas, tongkat
- **4 suasana**: senja, siang, malam, mendung
- **Format** 16:9 atau 9:16 (TikTok, Reels, Shorts)
- **Durasi** ±1 sampai ±20 menit, panjang naskah diukur otomatis
- **Naskah** versi ElevenLabs (pakai audio tag) atau tanpa tag
- **Pas sama suara**: waktu tiap kalimat dibaca dari audio aslinya, jadi gerakan tokoh jatuh di kata yang tepat
- **Hasil akhir**: MP4 + satu file JS mandiri yang bisa jalan di halaman web mana pun

## 📦 Cara pasang

**Cara 1, lewat Claude (paling gampang).** Kirim ini ke Claude:

> download skill ini https://github.com/d4nteenc-hub/andara-animation terus jadiin file .skill biar bisa kupasang

Lalu simpan skill-nya dari kartu file yang dikirim Claude.

**Cara 2, upload manual.**
1. Klik **Code → Download ZIP**, lalu ekstrak.
2. Ganti nama folder `andara-animation-main` jadi `andara-animation`, lalu zip lagi folder itu.
3. Di Claude, buka **Customize → Skills → + → Create skill → Upload a skill**, lalu pilih zip-nya.

Fitur **Create and edit files** harus aktif (**Settings → Capabilities**).
Untuk update ke versi baru: hapus skill lama, lalu pasang lagi.

## 🚀 Cara pakai

Cukup bilang, misalnya:

> buatin animasi komedi tentang kucing yang pengen jadi astronot

1. **Tanya jawab** dalam 1 kartu: cerita, genre, suara, 2D/3D, format, durasi
2. **Naskah** ditulis dalam 1 blok, gampang di-copy di HP
3. **Kamu bikin suaranya** di ElevenLabs atau TTS lain
4. **Kirim audionya** ke Claude
5. **Claude render** videonya
6. **Jadi**: MP4 + file JS

### Command

| Bilang | Hasilnya |
|---|---|
| `langsung buatin` · `gas` · `bikin aja` | Naskah langsung ditulis tanpa nanya lagi |
| `kasih 3 ide dulu` | Dapat 3 ide cerita buat dipilih |
| `terserah kamu` | Claude yang milih ceritanya |
| `diskusi dulu` | Ngobrol dulu, belum bikin file apa pun |

## ⏱️ Durasi dan kuota ElevenLabs

ElevenLabs gratis memberi **10.000 karakter per bulan** (spasi dan tag ikut dihitung), sekitar 10 menit suara.

| Durasi | Perkiraan karakter | ElevenLabs gratis |
|---|---|:---:|
| Pendek ±1–2 menit | ±1.400 | ✅ |
| Sedang ±5 menit | ±4.750 | ✅ |
| Panjang ±10 menit | ±9.000–9.900 | ✅ pas |
| Sangat panjang ±20 menit | ±19.000 | ❌ pakai TTS lain atau dibagi 2 |

Kalau pakai TTS lain tanpa tag, panjangnya bebas.

## 📁 Isi repo

```
SKILL.md                 alur kerja utama skill
references/              aturan naskah, tokoh, gaya, sutradara, render
assets/engine/           engine + renderer 2D dan 3D (gaya terkunci)
assets/project/scene.js  template sutradara per video
assets/three.r128.min.js three.js untuk mode 3D
scripts/                 cek naskah, bikin proyek, timing audio, render, bundle
preview/                 gambar untuk README ini
```

## ⚠️ Catatan

- Claude tidak bisa membuat suaranya. Suara dibuat sendiri di ElevenLabs atau TTS lain.
- Render butuh waktu. Video 10–20 menit bisa makan waktu berjam-jam, dan Claude akan kasih perkiraan dulu.
- Satu video memakai satu latar; belum bisa ganti tempat di tengah video.
- Belum bisa: duduk, tiduran, membawa barang, berpelukan.
- Semua kode ditulis tanpa komentar.

## 📄 Lisensi pihak ketiga

three.js r128 © three.js authors, lisensi MIT (lihat `assets/three.LICENSE.txt`).
