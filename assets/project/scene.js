/* ANDARA SCENE (director file) - satu-satunya file yang diubah per video.
 * Engine dan renderer TIDAK diubah: itulah yang menjaga gaya gambar, karakter, dan langit tetap sama di semua video.
 * Semua waktu dalam detik dan harus cocok dengan audio (lihat timing.json dari scripts/audio_timing.py).
 *
 * Penanda DUR dan BEATS (komentar kecil di sekitar angka durasi dan array beats) diisi otomatis oleh audio_timing.py.
 * Jangan dihapus atau diubah bentuknya.
 */
window.SCENE = {
  duration: /*DUR*/20/*ENDDUR*/,

  /* mood global dari audio (opsional). Karakter yang punya mood:'beats' mengikutinya; kamera/fx memakai intensitas 'i'. */
  beats: /*BEATS*/[
    { t: 0,  mood: 'calm',  i: 0.2 },
    { t: 10, mood: 'happy', i: 0.4 }
  ]/*ENDBEATS*/,

  /* dunia. tod: dusk | day | night | overcast  (langit dikunci per tod, jangan bikin langit sendiri)
   * type: 'city' (kota berlapis + jalan) | 'studio' (latar polos)   ash:true = abu jatuh   light:{kind:'sun'|'moon'|'none',x,y} */
  env: { type: 'city', tod: 'dusk', seed: 7, clouds: true },

  /* efek opsional. meteor: { x: .2, y: .19 } = ancaman bercahaya dari langit. shake mengikuti beats.i */
  fx: { shake: true, vignette: true, meteor: null },

  /* kamera: keys = [{t, x (0..1), zoom}], push = zoom perlahan sepanjang video, shake = pengali getaran */
  camera: { push: 0.04, keys: [] },

  /* pemeran. Tiap orang HARUS beda (tipe, warna baju, celana, rambut, penutup kepala, aksesori). Lihat references/characters.md.
   * Boleh tulis manual, atau Andara.autoCast(n, seed, {types, z}) untuk banyak orang yang dijamin beda-beda.
   *   type: man | woman | boy | girl | elder_m | elder_f        build: slim | avg | stocky       scale: .94-1.06
   *   top: {style: tee|long|hoodie|dress, color, accent}   bottom: {style: pants|shorts|skirt, color}   shoes: {color}
   *   hair: {style: short|crop|long|ponytail|bun|afro|elder|none, color}   head: cap|beanie|hijab|peci   acc: ['glasses','backpack','bag','scarf','tie','cane']
   *   z: 0 depan, 1-4 makin jauh (otomatis lebih kecil dan lebih tinggi di layar) */
  cast: [
    { id: 'a', type: 'man',   top: { style: 'long', color: '#2A9D8F' }, bottom: { style: 'pants', color: '#5A6B8C' }, hair: { style: 'short', color: '#6B4A2F' }, acc: ['glasses'] },
    { id: 'b', type: 'woman', top: { style: 'tee', color: '#F4A261' },  bottom: { style: 'skirt', color: '#5C4A7A' }, hair: { style: 'ponytail', color: '#8A5A2B' }, acc: ['bag'] }
  ],

  /* garis waktu per karakter. Tiap key: { t, act, mood, x, to, dur, face, turn, angle, look:[lx,ly] }
   *   act : idle | walk | run | wave | talk | point | cheer | shield | think      (walk/run: isi x dan to, kecepatan otomatis)
   *   mood: calm | happy | laugh | sad | angry | surprise | alert | fear | shock | grim | deadpan | tired | 'beats'
   *   x/to: posisi horizontal 0 (kiri) .. 1 (kanan).  face: 1 kanan, -1 kiri (otomatis mengikuti arah jalan)
   * Taruh key 'talk' saat narator memerankan suara karakter itu; tidak ada lip-sync, mulut hanya ekspresi. */
  tracks: {
    a: [
      { t: 0, act: 'idle', x: .35, mood: 'calm' },
      { t: 3, act: 'talk', mood: 'happy' },
      { t: 8, act: 'walk', to: .6, mood: 'calm' },
      { t: 12, act: 'idle', mood: 'calm' }
    ],
    b: [
      { t: 0, act: 'idle', x: .7, mood: 'calm', face: -1 },
      { t: 5, act: 'wave', mood: 'happy' },
      { t: 9, act: 'idle', mood: 'calm' }
    ]
  }
};
Andara.start(SCENE);
