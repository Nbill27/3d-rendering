// Beat times (ESTIMASI, bukan librosa). VO Kira sudah datang (65.27 detik)
// dan frame table sudah LOCKED dari Whisper (1972 frame, 65.73 detik),
// tapi mix audio final belum ada; tempo
// 100 BPM diasumsikan untuk music bed dokumenter yang tenang, beat
// tiap 0.6 detik dari 0.10 detik sampai akhir video (110 beat, terakhir
// 65.50 dtk). Saat final mix ada, jalankan librosa dan GANTI file ini
// dengan BEAT_TIMES dan BEAT_BPM asli (pola beats.ts Blambangan).
// Word timing tetap dari Whisper (words.ts), bukan dari librosa.
// Do not hand-edit the generated list below; regenerate it from the real mix.
export const BEAT_TIMES: number[] = [
  0.100, 0.700, 1.300, 1.900, 2.500, 3.100, 3.700, 4.300,
  4.900, 5.500, 6.100, 6.700, 7.300, 7.900, 8.500, 9.100,
  9.700, 10.300, 10.900, 11.500, 12.100, 12.700, 13.300, 13.900,
  14.500, 15.100, 15.700, 16.300, 16.900, 17.500, 18.100, 18.700,
  19.300, 19.900, 20.500, 21.100, 21.700, 22.300, 22.900, 23.500,
  24.100, 24.700, 25.300, 25.900, 26.500, 27.100, 27.700, 28.300,
  28.900, 29.500, 30.100, 30.700, 31.300, 31.900, 32.500, 33.100,
  33.700, 34.300, 34.900, 35.500, 36.100, 36.700, 37.300, 37.900,
  38.500, 39.100, 39.700, 40.300, 40.900, 41.500, 42.100, 42.700,
  43.300, 43.900, 44.500, 45.100, 45.700, 46.300, 46.900, 47.500,
  48.100, 48.700, 49.300, 49.900, 50.500, 51.100, 51.700, 52.300,
  52.900, 53.500, 54.100, 54.700, 55.300, 55.900, 56.500, 57.100,
  57.700, 58.300, 58.900, 59.500, 60.100, 60.700, 61.300, 61.900,
  62.500, 63.100, 63.700, 64.300, 64.900, 65.500,
];
export const BEAT_BPM = 100.0;
/** Gentle pulse 0..1: soft attack on every second beat, exp decay.
 *  t is seconds. Pulse peaks at each 2nd beat and falls to ~0.05
 *  after 0.8 s, so the world breathes at ~half the beat rate, never at full BPM. */
export const beatPulse = (t: number): number => {
  let p = 0;
  for (let i = 0; i < BEAT_TIMES.length; i += 2) {
    const dt = t - BEAT_TIMES[i];
    if (dt < 0) break;
    if (dt < 0.8) p = Math.max(p, Math.exp(-3.2 * dt));
  }
  return p;
};
