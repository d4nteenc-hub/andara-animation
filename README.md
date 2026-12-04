# 🎬 Andara Animation

**Skill Claude untuk bikin animasi.** Kasih ide atau cerita, hasilnya video animasi stickman bernarasi dalam bentuk **MP4 + file JS**.

## ✨ Bisa bikin apa

- Animasi **2D** dan **3D**
- Genre apa aja: komedi, drama, what-if, keseharian, edukasi, dan lainnya
- Format **16:9** atau **9:16** (TikTok, Reels, Shorts)
- Durasi sekitar **1 sampai 20 menit**

## 🎨 Gaya animasinya

Stickman berkulit hitam dengan wajah putih dan baju warna-warni, langit gradasi sinematik, dan kota berlapis. Gayanya sama di setiap video.

## 🚀 Cara pakai

Cukup bilang, misalnya:

> buatin animasi komedi tentang kucing yang pengen jadi astronot

1. Jawab pertanyaan singkat: cerita, genre, suara, 2D/3D, format, durasi
2. Bilang `gas`, lalu naskahnya ditulis
3. Bikin suaranya di ElevenLabs atau TTS lain, lalu kirim audionya ke Claude
4. Claude bikin animasinya: kamu dapat MP4 + file JS

## 📦 Cara pasang

Aktifkan **Create and edit files** (**Settings → Capabilities**).

**Cara 1, lewat Claude.** Kirim pesan ini ke Claude, lalu ketuk **Simpan skill** di kartu yang muncul:

```
Pasang skill andara-animation. Jalankan di shell: cd /tmp && rm -rf andara-animation andara-animation.skill && git clone --depth 1 https://github.com/d4nteenc-hub/andara-animation && rm -rf andara-animation/.git && (zip -qr -X andara-animation.skill andara-animation || python3 -m zipfile -c andara-animation.skill andara-animation). Lalu kirim /tmp/andara-animation.skill ke aku pakai SendUserFile dengan display "attach" supaya muncul kartu Simpan skill. Kalau tidak ada SendUserFile, pakai present_files.
```

**Cara 2, upload manual.**
1. Klik **Code → Download ZIP**, lalu ekstrak.
2. Ganti nama folder `andara-animation-main` jadi `andara-animation`, lalu zip lagi folder itu.
3. Di Claude, buka **Customize → Skills → + → Create skill → Upload a skill**, lalu pilih zip-nya.

**Update:** kirim lagi pesan Cara 1, lalu simpan dari kartu file.

## 📁 Isi repo

```
SKILL.md                 alur kerja skill
references/              panduan naskah, tokoh, gaya, sutradara, render
assets/engine/           mesin animasi 2D dan 3D
assets/project/scene.js  template adegan
assets/three.r128.min.js three.js untuk mode 3D
scripts/                 alat bantu naskah, audio, dan render
```

## 📄 Lisensi pihak ketiga

three.js r128 © three.js authors, lisensi MIT (lihat `assets/three.LICENSE.txt`).
