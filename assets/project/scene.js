window.SCENE = {
  duration: 20,
  beats: [
    { t: 0, mood: 'calm', i: 0.2 },
    { t: 10, mood: 'happy', i: 0.4 }
  ],
  env: { type: 'city', tod: 'dusk', seed: 7, clouds: true },
  fx: { shake: true, vignette: true, meteor: null },
  camera: { push: 0.04, keys: [] },
  cast: [
    { id: 'a', type: 'man', top: { style: 'long', color: '#2A9D8F' }, bottom: { style: 'pants', color: '#5A6B8C' }, hair: { style: 'short', color: '#6B4A2F' }, head: 'cap' },
    { id: 'b', type: 'woman', role: 'main', top: { style: 'long', color: '#F4A261' }, bottom: { style: 'longskirt', color: '#5C4A7A' }, head: { style: 'hijab', color: '#F1E6D6' }, acc: ['bag'] }
  ],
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
