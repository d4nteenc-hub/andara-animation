# 🎬 Andara Animation

Skill Claude untuk bikin **video animasi stickman bernarasi**, mulai dari ide cerita, naskah suara, sampai jadi **MP4 + file JS**.
Bisa **2D** dan **3D**, dan gayanya selalu sama di setiap video.

## ✨ Fitur

- **Gaya terkunci**: tokoh berkulit hitam dengan wajah putih dan baju warna-warni, langit gradasi sinematik, kota berlapis
- **2D dan 3D kualitasnya setara**: satu file `scene.js` dipakai untuk dua-duanya
- **8 tipe tubuh**: pria, wanita, remaja cowok, remaja cewek, anak cowok, anak cewek, kakek, nenek, plus pilihan baju, rok panjang, rambut, hijab, peci, topi, kacamata, tas, tongkat
- **Hijab**: tokoh utama perempuan dan keluarga perempuannya berhijab, tokoh pendukung dan figuran perempuan campur (sekitar separuh). Bisa diubah lewat perintah atau premis cerita
- **4 suasana**: senja, siang, malam, mendung
- **Format** 16:9 atau 9:16 (TikTok, Reels, Shorts)
- **Durasi** ±1 sampai ±20 menit, panjang naskah diukur otomatis
- **Naskah** versi ElevenLabs (pakai audio tag) atau tanpa tag
- **Pas sama suara**: waktu tiap kalimat diperkirakan dari panjang teks dan jeda di audio
- **Render bisa dilanjut**: video dirender per potongan ±60 detik; kalau terhenti, jalankan lagi dan potongan yang sudah jadi dilewati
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
2. **Ringkasan**: Claude merangkum pilihanmu lalu menunggu. Naskah baru ditulis setelah kamu bilang `gas` (atau sejenisnya)
3. **Naskah** ditulis dalam 1 blok, gampang di-copy di HP
4. **Kamu bikin suaranya** di ElevenLabs atau TTS lain
5. **Kirim audionya** ke Claude
6. **Claude render** videonya
7. **Jadi**: MP4 + file JS

Kalau perintah `gas` sudah ada di pesan pertama, naskah langsung ditulis.

### Command

| Bilang | Hasilnya |
|---|---|
| `langsung buatin` · `gas` · `bikin aja` | Naskah ditulis sekarang; yang belum dijawab diisi pilihan bawaan |
| `kasih 3 ide dulu` | Dapat 3 ide cerita buat dipilih, lalu Claude merangkum dan menunggu `gas` |
| `terserah kamu` | Claude yang milih ceritanya, lalu merangkum dan menunggu `gas` |
| `diskusi dulu` | Ngobrol dulu di tahap mana pun, belum bikin file apa pun |
| `tanpa hijab` | Nggak ada tokoh yang berhijab, termasuk tokoh utama dan keluarganya |
| `semuanya hijab` | Semua tokoh perempuan berhijab, termasuk figuran |

## 🧕 Hijab

Berlaku untuk anak cewek, remaja cewek, wanita, dan nenek. Urutannya: perintahmu dulu, lalu premis cerita, lalu bawaan.

- **Perintah**: `tanpa hijab`, `semuanya hijab`, atau perintah untuk satu tokoh saja.
- **Premis**: misalnya "what if semua orang di bumi beragama Islam" berarti semua perempuan berhijab (kecuali tokoh yang
  digambarkan sebagai pendosa); "what if manusia tanpa agama" berarti tidak ada yang berhijab.
- **Bawaan**: tokoh utama perempuan dan keluarga perempuannya berhijab; teman, guru, tetangga, dan figuran perempuan sekitar separuh.

Tokoh berhijab otomatis berlengan panjang dan kakinya tertutup (celana panjang atau rok/gaun sampai mata kaki).
Warna hijab beda-beda dan serasi dengan bajunya. Aturan dari perintah atau premis hanya berlaku untuk video itu.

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
```

## ⚠️ Catatan

- Claude tidak bisa membuat suaranya. Suara dibuat sendiri di ElevenLabs atau TTS lain.
- Render butuh waktu. Video 10–20 menit bisa makan waktu berjam-jam, dan Claude akan kasih perkiraan dulu.
- Satu video memakai satu latar; belum bisa ganti tempat di tengah video.
- Belum bisa: duduk, tiduran, membawa barang, berpelukan.
- Semua kode ditulis tanpa komentar.

## 📄 Lisensi pihak ketiga

three.js r128 © three.js authors, lisensi MIT (lihat `assets/three.LICENSE.txt`).
