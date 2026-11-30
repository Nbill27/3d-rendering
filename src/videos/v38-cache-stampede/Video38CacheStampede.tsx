// "DiBalikLayarCacheStampede": format "Di Balik Layar" EP 07.
// Topik: Cache Stampede (thundering herd), konsep backend (BUKAN CVE).
// 5 slide, 67,5 detik, 2025 frame @30fps. (VO 135 kata, 130,8 kata/mnt,
// durasi mengikuti VO)
// Gaya KINETIC TYPE (STYLE.md di projects/style-kinetic-type/), dipelajari
// dari TikTok @anonimustz 30 Nov 2026, dipakai mulai EP 06. Gaya kertas
// cokelat EP 01-05 TIDAK dipakai lagi.
// Palet hanya 4 warna: hitam pekat #121110, krem kertas #F2E8D5,
// putih/abu-abu, merah terang #E5484D. Dua latar sebagai tanda baca:
// krem = hook/bukti/penutup, hitam = narasi cepat.
// Tipografi 3 tingkat, satu font tebal: konteks kecil abu-abu, isi besar
// (Anton), kata kunci jauh lebih besar merah + underline coretan.
// Teks adalah visual utama: layar penuh, kata muncul satu per satu
// pop/scale 0,2-0,4 detik sinkron VO (timing kata HASIL WhisperX,
// captions38.ts). Bukan karaoke.
// Bukti ditempel scrapbook (kartu Facebook berbingkai selotip + label
// tanggal + kredit sumber). Satu perbandingan kunci jadi diagram pil
// dua kolom. Punchline diulang visual ("40.000" dari slide 4 muncul
// lagi di diagram). Penutup tanda tanya raksasa merah + ajakan komentar.
// Pacing 15-20 beat, tiap beat 2-4 detik, satu pelambatan di diagram
// slide 5. Transisi antar slide hard cut. Tanpa gerakan kamera.
// VO ElevenLabs Alvar (voice_id 8py0rPdIK626Y4I858QV, model eleven_v4),
// 1 take per baris: L1t1 / L2t2 / L3t1 / L4t1 / L5t1, spread median
// pitch 1,12 st. Mix 67,500 dtk, -15,0 LUFS.
// PENYELARASAN KE EP 06 (30 Nov 2026): header gaya EP 06 (teks
// "DI BALIK LAYAR" polos + chip "EP 07" outline merah) di semua slide,
// grain kertas diperkuat + lapis drift (aturan latar EP 06), busur
// hitam gaya EP 06 (pusat 540,2050), elemen pengisi di area kosong
// (kartu S1, baris rumus S4, chip 5A, baris 5B, pil rekap penutup).
// Script, VO, mix, caption, timing slide, durasi 2025 frame TIDAK berubah.
// Semua diagram dari div/SVG, tanpa prop GLB, tanpa karakter, tanpa
// watermark (watermark "newdev" tengah ditempel belakangan pakai ffmpeg).
// Zona aman bawah 400 px kosong (konten di atas y=1520).
// FAKTA (riset 30 Nov 2026, lihat REFERENCES.md): cache stampede =
// satu key kedaluwarsa lalu ribuan request serbu DB barengan; di lokal
// tidak terasa karena 1 pengguna; hit rate 99,9 persen artinya DB cuma
// melihat 1 dari 1.000 request; Facebook down 2,5 jam 23 Sep 2010 karena
// herd; rumus query = laju request x waktu rebuild; ilustrasi 50.000
// req/detik x 0,8 detik = 40.000 query (ILUSTRASI, bukan benchmark);
// perbaikan lock sebelum rebuild + stale-while-revalidate; kode satu
// baris SET lock:produk:42 1 NX PX 5000.
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
// Font terbundel lokal lewat Fontsource, sama seperti EP 01-05.
import "@fontsource/anton/400.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { CAPTIONS, type KaraokeWord } from "./captions38";

const FPS = 30;
const BLACK = "#121110";
const CREAM = "#F2E8D5";
const PAPER = "#FBF6EA";
const WHITE = "#FFFFFF";
const GREY = "#9A938A";
const GREY_DARK = "#6E675C";
const RED = "#E5484D";
const PANEL_DARK = "#251C12";
const DISPLAY = "'Anton', 'Arial Narrow', sans-serif";
const SANS = "'Poppins', Arial, Helvetica, sans-serif";
const MONO = "'JetBrains Mono', Menlo, Consolas, monospace";

// Batas slide (frame): penempatan VO rapat 0.00 / 7.95 / 16.09 / 29.50 / 47.88 dtk.
// Durasi total 2025 frame (67,5 dtk) dicatat di Composition.tsx saat staging.
const slideIndex = (frame: number): number => {
  if (frame < 239) return 0;
  if (frame < 483) return 1;
  if (frame < 885) return 2;
  if (frame < 1436) return 3;
  return 4;
};

// Napas 0..1 (0,5 di tengah), periode `period` frame, fase `phase` frame.
const breathe = (frame: number, period: number, phase = 0): number =>
  0.5 + 0.5 * Math.sin((2 * Math.PI * (frame + phase)) / period);

// Pop dengan spring (kata): scale 0.6 ke 1 dengan overshoot kecil.
const popStyle = (frame: number, startF: number, big = false): React.CSSProperties => {
  const raw = spring({
    frame: frame - startF,
    fps: FPS,
    config: { damping: 12, stiffness: 200, mass: 0.55 },
  });
  const s = Math.min(big ? 1.15 : 1.08, Math.max(0, raw));
  const base = big ? 0.5 : 0.6;
  const span = big ? 0.65 : 0.4;
  return {
    opacity: interpolate(raw, [0, 0.6], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    transform: `scale(${(base + span * s).toFixed(4)})`,
  };
};

// Entrance 0..1, ease-out cubic, durasi ~12 frame (400ms).
const enter = (local: number, delay: number, dur = 12): number =>
  interpolate(local - delay, [0, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

const enterStyle = (
  local: number,
  delay: number,
  rise = 20,
): React.CSSProperties => {
  const e = enter(local, delay);
  return {
    opacity: e,
    transform: `translateY(${((1 - e) * rise).toFixed(1)}px)`,
  };
};

// Tekstur kertas: noise fractal, aturan latar EP 06 (baseFrequency 0.5,
// 3 oktaf, matriks alpha 0.75, opacity 0.20 di krem / 0.09 di hitam).
// Krem dinaikkan dari 0.13 (30 Nov 2026, bill: latar krem masih polos).
const PaperGrain: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: "absolute", left: 0, top: 0, opacity: dark ? 0.09 : 0.2 }}
  >
    <filter id="paperNoise">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.5"
        numOctaves="3"
        stitchTiles="stitch"
      />
      <feColorMatrix
        type="matrix"
        values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.26  0 0 0 0.75 0"
      />
    </filter>
    <rect width={1080} height={1920} filter="url(#paperNoise)" />
  </svg>
);

// Lapisan grain: satu statis + satu drift ±6px (siklus 8 detik), aturan EP 06.
// Krem dapat satu lapis lagi (counter-drift) supaya tekstur kertas benar-benar
// kelihatan (30 Nov 2026, bill: latar krem masih polos). Hitam tetap 2 lapis.
const GrainLayer: React.FC<{ frame: number; dark?: boolean }> = ({
  frame,
  dark,
}) => {
  const drift = 6 * Math.sin((2 * Math.PI * frame) / 240);
  return (
    <>
      <PaperGrain dark={dark} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: `translateY(${drift.toFixed(2)}px)`,
        }}
      >
        <PaperGrain dark={dark} />
      </div>
      {!dark && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transform: `translateY(${(-drift).toFixed(2)}px)`,
          }}
        >
          <PaperGrain dark={dark} />
        </div>
      )}
    </>
  );
};

// Busur konsentris + diagonal + lengkung samar di latar hitam, aturan EP 06
// (pusat 540,2050, jari-jari 800/1000/1200/1400).
const BlackArcs: React.FC = () => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: "absolute", left: 0, top: 0, opacity: 0.85 }}
  >
    <circle cx={540} cy={2050} r={800} fill="none" stroke="#242424" strokeWidth={2.5} />
    <circle cx={540} cy={2050} r={1000} fill="none" stroke="#242424" strokeWidth={2.5} />
    <circle cx={540} cy={2050} r={1200} fill="none" stroke="#202020" strokeWidth={2.5} />
    <circle cx={540} cy={2050} r={1400} fill="none" stroke="#202020" strokeWidth={2.5} />
    <path d="M-100 260 L1180 80" fill="none" stroke="#202020" strokeWidth={2} />
    <path d="M-100 1780 L1180 1600" fill="none" stroke="#202020" strokeWidth={2} />
    <path
      d="M-100 420 C 300 340, 700 500, 1180 400"
      fill="none"
      stroke="#2B2B2B"
      strokeWidth={3}
    />
    <path
      d="M-100 900 C 300 820, 700 980, 1180 880"
      fill="none"
      stroke="#2B2B2B"
      strokeWidth={3}
    />
    <path
      d="M-100 1420 C 300 1340, 700 1500, 1180 1400"
      fill="none"
      stroke="#242424"
      strokeWidth={3}
    />
    <path
      d="M-100 1700 C 300 1640, 700 1760, 1180 1680"
      fill="none"
      stroke="#242424"
      strokeWidth={3}
    />
  </svg>
);

// Busur konsentris + diagonal + lengkung samar di latar krem, cerminan
// BlackArcs (30 Nov 2026, bill: latar krem masih polos). Jari-jari besar
// (1500-2050, pusat 540,2050) supaya busur menyapu pita kosong atas
// (y 150-450 di S1) yang tidak terjangkau busur hitam. Tone krem gelap
// #C9BB96-#D8CCAF, cukup kontras untuk kelihatan di still, tetap halus.
const CreamArcs: React.FC = () => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: "absolute", left: 0, top: 0, opacity: 0.9 }}
  >
    <circle cx={540} cy={2050} r={1500} fill="none" stroke="#D8CCAF" strokeWidth={3} />
    <circle cx={540} cy={2050} r={1700} fill="none" stroke="#D3C6A6" strokeWidth={3} />
    <circle cx={540} cy={2050} r={1900} fill="none" stroke="#CFC3A8" strokeWidth={3} />
    <circle cx={540} cy={2050} r={2050} fill="none" stroke="#C9BB96" strokeWidth={3} />
    <path d="M-100 420 L1180 240" fill="none" stroke="#CFC3A8" strokeWidth={2.5} />
    <path d="M-100 1780 L1180 1600" fill="none" stroke="#CFC3A8" strokeWidth={2.5} />
    <path
      d="M-100 620 C 300 540, 700 700, 1180 600"
      fill="none"
      stroke="#D8CCAF"
      strokeWidth={3}
    />
    <path
      d="M-100 1700 C 300 1640, 700 1760, 1180 1680"
      fill="none"
      stroke="#D8CCAF"
      strokeWidth={3}
    />
  </svg>
);

// Header gaya EP 06 di semua slide: teks "DI BALIK LAYAR" polos
// (Poppins 800, 28px) + chip "EP 07" outline merah.
const Header: React.FC<{ onCream: boolean; frame: number }> = ({
  onCream,
  frame,
}) => (
  <>
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 92,
        fontFamily: SANS,
        fontSize: 28,
        fontWeight: 800,
        letterSpacing: 5,
        color: onCream ? BLACK : PAPER,
        ...enterStyle(frame, 0, 10),
      }}
    >
      DI BALIK LAYAR
    </div>
    <div
      style={{
        position: "absolute",
        right: 70,
        top: 84,
        border: `2px solid ${RED}`,
        borderRadius: 999,
        padding: "10px 22px",
        fontFamily: SANS,
        fontSize: 26,
        fontWeight: 800,
        letterSpacing: 2,
        color: RED,
        ...enterStyle(frame, 4, 10),
      }}
    >
      EP 07
    </div>
  </>
);

// Satu kata kinetik: pop saat waktunya tiba, lalu diam.
type Role = "body" | "ctx" | "key";
const Word: React.FC<{
  word: KaraokeWord;
  role: Role;
  onCream: boolean;
  frame: number;
}> = ({ word, role, onCream, frame }) => {
  const startF = Math.round(word.start * FPS);
  const style = popStyle(frame, startF, role === "key");
  const base: React.CSSProperties =
    role === "key"
      ? {
          fontFamily: DISPLAY,
          fontSize: 150,
          lineHeight: 1.05,
          color: RED,
          position: "relative",
          display: "inline-block",
          // Margin samping ekstra: Anton sangat rapat, tanpa ini kata
          // kunci berurutan menyatu jadi "1dari1.000" (still v2).
          marginLeft: 14,
          marginRight: 14,
        }
      : role === "ctx"
        ? {
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 44,
            lineHeight: 1.3,
            color: onCream ? GREY_DARK : GREY,
            display: "inline-block",
          }
        : {
            fontFamily: DISPLAY,
            fontSize: 76,
            lineHeight: 1.12,
            color: onCream ? BLACK : WHITE,
            display: "inline-block",
          };
  // Underline coretan merah digambar setelah kata kunci pop (10 frame).
  const u = interpolate(frame - startF - 8, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <span style={{ ...base, ...style }}>
      {word.t.trim()}
      {role === "key" && (
        <span
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: -6,
            height: 10,
            backgroundColor: RED,
            borderRadius: 5,
            transform: `scaleX(${u.toFixed(3)})`,
            transformOrigin: "left center",
          }}
        />
      )}
    </span>
  );
};

// Aliran kata satu slide: flex-wrap, tengah, baseline sejajar.
// Kata kunci (role "key") selalu mulai di baris baru: kata 150px yang
// berbagi baris dengan kata 44/76px akan menimpa baris tetangga
// (terlihat di still v1: "serbu" menutup "request", "cache" menabrak
// "kodenya. Namanya"). Break hanya sebelum kata kunci pertama dari
// satu rangkaian kata kunci berurutan, jadi "1 dari 1.000" tetap
// satu baris.
const WordFlow: React.FC<{
  slide: number;
  roles: Role[];
  onCream: boolean;
  slice?: [number, number];
}> = ({ slide, roles, onCream, slice }) => {
  const frame = useCurrentFrame();
  const all = CAPTIONS[slide];
  const words = slice ? all.slice(slice[0], slice[1]) : all;
  const items: React.ReactNode[] = [];
  words.forEach((w, i) => {
    const role = roles[i] ?? "body";
    if (role === "key" && (i === 0 || roles[i - 1] !== "key")) {
      items.push(
        <div key={`br-${i}`} style={{ flexBasis: "100%", height: 0 }} />,
      );
    }
    items.push(
      <Word key={i} word={w} role={role} onCream={onCream} frame={frame} />,
    );
  });
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        justifyContent: "center",
        columnGap: 26,
        rowGap: 16,
        width: "100%",
      }}
    >
      {items}
    </div>
  );
};

// Pil label diagram: pop + naik.
const Pill: React.FC<{
  frame: number;
  startF: number;
  label: string;
  bg: string;
  color: string;
  border?: string;
}> = ({ frame, startF, label, bg, color, border }) => {
  const e = enter(frame, startF, 8);
  return (
    <div
      style={{
        opacity: e,
        transform: `translateY(${((1 - e) * 24).toFixed(1)}px)`,
        backgroundColor: bg,
        color,
        border: border ?? "none",
        borderRadius: 999,
        padding: "16px 30px",
        fontFamily: DISPLAY,
        fontSize: 40,
        letterSpacing: 1,
        textAlign: "center",
      }}
    >
      {label}
    </div>
  );
};

/* ---------------------------------------------------------------- */
/* Slide 1: hook, latar krem. Kata kunci CACHE STAMPEDE merah raksasa. */
/* ---------------------------------------------------------------- */
const Slide1: React.FC = () => {
  const frame = useCurrentFrame();
  const roles: Role[] = [
    "body", "body", "body", "body", "body", "body", "body", "body",
    "body", "body", "ctx", "ctx", "ctx", "ctx", "key", "key",
  ];
  const kw = CAPTIONS[0][14].start; // "cache"
  return (
    <AbsoluteFill style={{ backgroundColor: CREAM }}>
      <CreamArcs />
      <GrainLayer frame={frame} />
      <Header onCream frame={frame} />
      <div
        style={{
          position: "absolute",
          top: 240,
          left: 64,
          right: 64,
          bottom: 500,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <WordFlow slide={0} roles={roles} onCream />
      </div>
      {/* Kartu bukti ditempel di bawah kata kunci (aturan latar EP 06):
          masuk saat kata kunci "cache" muncul, isi dari naskah L2/L4. */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 1290,
          width: 800,
          background: PAPER,
          border: "2px solid rgba(18,17,16,0.25)",
          borderRadius: 8,
          boxShadow: "8px 10px 0 rgba(18,17,16,0.10), 8px 14px 28px rgba(0,0,0,0.22)",
          padding: "26px 36px 24px",
          boxSizing: "border-box",
          textAlign: "center",
          opacity: enterStyle(frame, Math.round(kw * FPS), 16).opacity,
          transform: `rotate(-1deg) translateY(${((1 - (enterStyle(frame, Math.round(kw * FPS), 16).opacity as number)) * 16).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -36,
            top: -20,
            width: 150,
            height: 44,
            background: "rgba(251,246,234,0.75)",
            border: "1px solid rgba(18,17,16,0.12)",
            transform: "rotate(-16deg)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 686,
            top: -20,
            width: 150,
            height: 44,
            background: "rgba(251,246,234,0.75)",
            border: "1px solid rgba(18,17,16,0.12)",
            transform: "rotate(12deg)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          }}
        />
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: 44,
            lineHeight: 1.1,
            color: BLACK,
            letterSpacing: 1,
          }}
        >
          SATU KEY KEDALUWARSA
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: BLACK,
            marginTop: 10,
          }}
        >
          ribuan request serbu DB barengan
        </div>
        <div
          style={{
            fontSize: 24,
            color: GREY_DARK,
            marginTop: 8,
          }}
        >
          Contoh nyata: Facebook down 2,5 jam · 23 Sep 2010
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- */
/* Slide 2: mekanisme, latar hitam. Titik request menyerbu kotak DB,  */
/* kotak DB bergetar merah saat kata "serbu" diucapkan.              */
/* ---------------------------------------------------------------- */
const Slide2: React.FC = () => {
  const frame = useCurrentFrame();
  const roles: Role[] = [
    "body", "body", "body", "body", "body", "body", "body", "body",
    "key", "body", "body", "body", "body", "body", "body", "body",
    "body", "body",
  ];
  // Jendela kata "serbu": 11.22-11.56 dtk = frame 337-347.
  const shaking = frame >= 337 && frame <= 352;
  const shakeX = shaking ? 10 * Math.sin((frame - 337) * 1.8) : 0;
  const dots = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <AbsoluteFill style={{ backgroundColor: BLACK }}>
      <BlackArcs />
      <GrainLayer frame={frame} dark />
      <Header onCream={false} frame={frame} />
      <div
        style={{
          position: "absolute",
          top: 330,
          left: 64,
          right: 64,
          height: 620,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <WordFlow slide={1} roles={roles} onCream={false} />
      </div>
      {/* Jalur request menuju DB */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 1120,
          height: 260,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 190,
            top: 128,
            height: 4,
            backgroundColor: "#3A332C",
            borderRadius: 2,
          }}
        />
        {dots.map((i) => {
          const x = ((frame - 239) * 7 + i * 110) % 720;
          const fade = interpolate(x, [560, 700], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 40 + x,
                top: 116,
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: i % 2 === 0 ? WHITE : RED,
                opacity: fade,
              }}
            />
          );
        })}
        {/* Kotak database */}
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 30,
            width: 190,
            height: 200,
            border: `5px solid ${shaking ? RED : WHITE}`,
            borderRadius: 18,
            backgroundColor: "#1E1A16",
            transform: `translateX(${shakeX.toFixed(1)}px)`,
            boxShadow: shaking ? `0 0 34px ${RED}88` : "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              width: 110,
              height: 14,
              borderRadius: 7,
              backgroundColor: shaking ? RED : WHITE,
            }}
          />
          <div
            style={{
              width: 110,
              height: 14,
              borderRadius: 7,
              backgroundColor: shaking ? RED : WHITE,
            }}
          />
          <div
            style={{
              width: 110,
              height: 14,
              borderRadius: 7,
              backgroundColor: shaking ? RED : WHITE,
            }}
          />
          <div
            style={{
              fontFamily: MONO,
              fontSize: 26,
              fontWeight: 700,
              color: shaking ? RED : WHITE,
              marginTop: 10,
            }}
          >
            DB
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- */
/* Slide 3: kenapa tidak terasa, latar hitam. "1.000" dicoret jadi "1". */
/* ---------------------------------------------------------------- */
const Slide3: React.FC = () => {
  const frame = useCurrentFrame();
  const roles: Role[] = [
    "body", "body", "body", "body", "body", "body", "body", "body",
    "body", "body", "body", "ctx", "ctx", "ctx", "ctx", "body", "body",
    "body", "body", "body", "ctx", "ctx", "ctx", "key", "key", "key",
    "body",
  ];
  // Kata kunci "1" mulai frame 815 (27.17 dtk).
  const vis = enter(frame, 815, 10);
  const strike = interpolate(frame - 827, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ backgroundColor: BLACK }}>
      <BlackArcs />
      <GrainLayer frame={frame} dark />
      <Header onCream={false} frame={frame} />
      <div
        style={{
          position: "absolute",
          top: 300,
          left: 64,
          right: 64,
          height: 640,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <WordFlow slide={2} roles={roles} onCream={false} />
      </div>
      {/* Visual: 1.000 dicoret jadi 1 */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 1080,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
          opacity: vis,
        }}
      >
        <div style={{ position: "relative" }}>
          <span
            style={{
              fontFamily: DISPLAY,
              fontSize: 150,
              color: GREY,
              lineHeight: 1,
            }}
          >
            1.000
          </span>
          <span
            style={{
              position: "absolute",
              left: -10,
              right: -10,
              top: "52%",
              height: 12,
              backgroundColor: RED,
              borderRadius: 6,
              transform: `scaleX(${strike.toFixed(3)})`,
              transformOrigin: "left center",
            }}
          />
        </div>
        <span
          style={{
            fontFamily: DISPLAY,
            fontSize: 110,
            color: WHITE,
            lineHeight: 1,
          }}
        >
          →
        </span>
        <span
          style={{
            fontFamily: DISPLAY,
            fontSize: 210,
            color: RED,
            lineHeight: 1,
          }}
        >
          1
        </span>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- */
/* Slide 4: dampak, latar krem. Kartu bukti scrapbook Facebook.      */
/* ---------------------------------------------------------------- */
const Slide4: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - 885;
  // Kata pemicu: down frame 906, Rumusnya 1069, Ilustrasi 1218, 40.000 1385.
  return (
    <AbsoluteFill style={{ backgroundColor: CREAM }}>
      <CreamArcs />
      <GrainLayer frame={frame} />
      <Header onCream frame={frame} />
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 80,
          right: 80,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            ...enterStyle(local, 0, 24),
            width: 920,
            backgroundColor: PAPER,
            borderRadius: 8,
            padding: "52px 56px 44px",
            transform: `translateY(${((1 - enter(local, 0)) * 24).toFixed(1)}px) rotate(-2deg)`,
            boxShadow: "0 18px 40px rgba(18,17,16,0.28)",
            position: "relative",
          }}
        >
          {/* Selotip */}
          <div
            style={{
              position: "absolute",
              top: -22,
              left: 60,
              width: 180,
              height: 44,
              backgroundColor: "rgba(255,255,255,0.55)",
              transform: "rotate(-4deg)",
              boxShadow: "0 2px 6px rgba(18,17,16,0.18)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: -22,
              right: 60,
              width: 180,
              height: 44,
              backgroundColor: "rgba(255,255,255,0.55)",
              transform: "rotate(5deg)",
              boxShadow: "0 2px 6px rgba(18,17,16,0.18)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <span
              style={{
                fontFamily: DISPLAY,
                fontSize: 54,
                color: BLACK,
                letterSpacing: 1,
              }}
            >
              FACEBOOK
            </span>
            <span
              style={{
                backgroundColor: RED,
                color: WHITE,
                fontFamily: DISPLAY,
                fontSize: 30,
                letterSpacing: 1,
                padding: "8px 20px",
                borderRadius: 999,
              }}
            >
              23 SEPTEMBER 2010
            </span>
          </div>
          <div
            style={{
              ...enterStyle(local, 21, 16),
              fontFamily: DISPLAY,
              fontSize: 118,
              lineHeight: 1.05,
              color: BLACK,
              marginTop: 34,
            }}
          >
            DOWN 2,5 JAM
          </div>
          <div
            style={{
              ...enterStyle(local, 184, 16),
              fontFamily: MONO,
              fontSize: 36,
              fontWeight: 500,
              color: BLACK,
              marginTop: 30,
            }}
          >
            query = laju request × waktu rebuild
          </div>
          <div
            style={{
              ...enterStyle(local, 500, 16),
              fontFamily: DISPLAY,
              fontSize: 128,
              lineHeight: 1.05,
              color: RED,
              marginTop: 26,
            }}
          >
            40.000 QUERY
          </div>
          <div
            style={{
              ...enterStyle(local, 333, 12),
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 32,
              color: GREY_DARK,
              marginTop: 18,
            }}
          >
            Ilustrasi: 50.000 request/detik × 0,8 detik
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 500,
              fontSize: 26,
              color: GREY_DARK,
              marginTop: 34,
            }}
          >
            Sumber: engineering.fb.com
          </div>
        </div>
      </div>
      {/* Baris rumus sebagai pil (pengisi area kosong bawah, aturan EP 06):
          masuk saat kata "40.000" diucapkan (local 500), isi dari L4. */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 1150,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          ...enterStyle(local, 505, 12),
        }}
      >
        <div
          style={{
            background: PAPER,
            border: `2px solid ${BLACK}`,
            borderRadius: 999,
            padding: "14px 24px",
            fontFamily: SANS,
            fontSize: 30,
            fontWeight: 800,
            color: BLACK,
            whiteSpace: "nowrap",
          }}
        >
          50.000 req/detik
        </div>
        <span style={{ fontFamily: DISPLAY, fontSize: 40, color: RED }}>×</span>
        <div
          style={{
            background: PAPER,
            border: `2px solid ${BLACK}`,
            borderRadius: 999,
            padding: "14px 24px",
            fontFamily: SANS,
            fontSize: 30,
            fontWeight: 800,
            color: BLACK,
            whiteSpace: "nowrap",
          }}
        >
          0,8 DETIK
        </div>
        <span style={{ fontFamily: DISPLAY, fontSize: 40, color: RED }}>=</span>
        <div
          style={{
            background: RED,
            border: `2px solid ${RED}`,
            borderRadius: 999,
            padding: "14px 24px",
            fontFamily: SANS,
            fontSize: 30,
            fontWeight: 800,
            color: WHITE,
            whiteSpace: "nowrap",
          }}
        >
          40.000 QUERY
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 1330,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 30,
          color: GREY_DARK,
          ...enterStyle(local, 520, 12),
        }}
      >
        Facebook pernah down dua setengah jam karena herd seperti ini.
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- */
/* Slide 5: perbaikan + diagram + penutup.                           */
/*  5A frame 1436-1692: kata L5 0-19, latar hitam.                   */
/*  5B frame 1693-1831: strip kode + diagram dua kolom, latar hitam. */
/*  5C frame 1832-2024: pertanyaan + ajakan komentar, latar krem.    */
/* ---------------------------------------------------------------- */
const Slide5: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - 1436;
  if (frame >= 1832) {
    // Bagian C: penutup, latar krem, tanda tanya raksasa berdenyut.
    // Kata 24-31 (pertanyaan, "stampede?" kata kunci), kata 32-34
    // ("Tulis di komentar.") tampil sebagai baris ajakan terpisah.
    const q = breathe(frame, 75);
    const qRoles: Role[] = [
      "body", "body", "body", "body", "body", "body", "body", "key",
    ];
    return (
      <AbsoluteFill style={{ backgroundColor: CREAM }}>
        <CreamArcs />
        <GrainLayer frame={frame} />
        <Header onCream frame={frame} />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 360,
            textAlign: "center",
            fontFamily: DISPLAY,
            fontSize: 900,
            lineHeight: 1,
            color: RED,
            opacity: 0.16 + 0.05 * q,
            transform: `scale(${(1 + 0.03 * q).toFixed(4)})`,
          }}
        >
          ?
        </div>
        <div
          style={{
            position: "absolute",
            top: 480,
            left: 64,
            right: 64,
            bottom: 560,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 40,
          }}
        >
          <WordFlow slide={4} roles={qRoles} onCream slice={[24, 32]} />
          <div
            style={{
              ...enterStyle(frame, 1931, 14),
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 56,
              color: BLACK,
              textAlign: "center",
            }}
          >
            Tulis di komentar.
          </div>
        </div>
        {/* Pil rekap (aturan penutup EP 06): masuk setelah ajakan komentar. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 1360,
            width: 1080,
            display: "flex",
            justifyContent: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              border: `2px solid ${BLACK}`,
              borderRadius: 999,
              padding: "14px 26px",
              fontFamily: SANS,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: 2,
              color: BLACK,
              ...enterStyle(frame, 1940, 12),
            }}
          >
            CACHE STAMPEDE
          </div>
          <div
            style={{
              background: RED,
              borderRadius: 999,
              padding: "14px 26px",
              fontFamily: SANS,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: 2,
              color: WHITE,
              ...enterStyle(frame, 1948, 12),
            }}
          >
            40.000 QUERY
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  if (frame >= 1693) {
    // Bagian B: strip kode + diagram dua kolom, latar hitam.
    // Denyut glow halus di strip kode selama token dibacakan (frame
    // 1736-1818) sampai akhir bagian: ekor setelah pil terakhir
    // (1784) sampai cut (1831) jadi tidak diam, tanpa ubah layout.
    const tokenGlow =
      frame >= 1736
        ? 0.5 + 0.5 * Math.sin(((frame - 1736) * 2 * Math.PI) / 45)
        : 0;
    return (
      <AbsoluteFill style={{ backgroundColor: BLACK }}>
        <BlackArcs />
        <GrainLayer frame={frame} dark />
        <Header onCream={false} frame={frame} />
        <div
          style={{
            position: "absolute",
            top: 300,
            left: 72,
            right: 72,
          }}
        >
          <div
            style={{
              ...enterStyle(local, 257, 20),
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 32,
              letterSpacing: 3,
              color: GREY,
              marginBottom: 18,
            }}
          >
            SATU BARIS KODE
          </div>
          <div
            style={{
              ...enterStyle(local, 257, 20),
              backgroundColor: PANEL_DARK,
              borderLeft: `10px solid ${RED}`,
              borderRadius: 8,
              padding: "30px 36px",
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 42,
              color: WHITE,
              whiteSpace: "nowrap",
              boxShadow: `0 0 ${(24 * tokenGlow).toFixed(0)}px rgba(229,72,77,${(0.35 * tokenGlow).toFixed(2)})`,
            }}
          >
            SET lock:produk:42 1 NX PX 5000
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 760,
            left: 72,
            right: 72,
            display: "flex",
            gap: 36,
          }}
        >
          {/* Kolom kiri: tanpa lock */}
          <div
            style={{
              flex: 1,
              backgroundColor: "#2A1512",
              border: `3px solid ${RED}55`,
              borderRadius: 20,
              padding: "34px 28px",
              display: "flex",
              flexDirection: "column",
              gap: 22,
              alignItems: "center",
            }}
          >
            <div
              style={{
                ...enterStyle(local, 264, 14),
                fontFamily: DISPLAY,
                fontSize: 42,
                color: RED,
                letterSpacing: 1,
              }}
            >
              TANPA LOCK
            </div>
            <Pill
              frame={frame}
              startF={1740}
              label="40.000 QUERY"
              bg={RED}
              color={WHITE}
            />
            <Pill
              frame={frame}
              startF={1752}
              label="DB KEOK"
              bg="transparent"
              color={RED}
              border={`3px solid ${RED}`}
            />
          </div>
          {/* Kolom kanan: dengan lock */}
          <div
            style={{
              flex: 1,
              backgroundColor: PAPER,
              borderRadius: 20,
              padding: "34px 28px",
              display: "flex",
              flexDirection: "column",
              gap: 22,
              alignItems: "center",
            }}
          >
            <div
              style={{
                ...enterStyle(local, 270, 14),
                fontFamily: DISPLAY,
                fontSize: 42,
                color: BLACK,
                letterSpacing: 1,
              }}
            >
              DENGAN LOCK
            </div>
            <Pill
              frame={frame}
              startF={1764}
              label="1 QUERY"
              bg={BLACK}
              color={WHITE}
            />
            <Pill
              frame={frame}
              startF={1776}
              label="SISANYA TUNGGU"
              bg="transparent"
              color={BLACK}
              border={`3px solid ${BLACK}`}
            />
          </div>
        </div>
        {/* Baris perbaikan kedua (pengisi area kosong bawah, verbatim L5). */}
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            top: 1300,
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 32,
            color: GREY,
            ...enterStyle(local, 320, 12),
          }}
        >
          Atau sajikan data lama sambil refresh di belakang layar.
        </div>
      </AbsoluteFill>
    );
  }
  // Bagian A: kata L5 0-19, latar hitam.
  const rolesA: Role[] = new Array(20).fill("body");
  return (
    <AbsoluteFill style={{ backgroundColor: BLACK }}>
      <BlackArcs />
      <GrainLayer frame={frame} dark />
      <Header onCream={false} frame={frame} />
      <div
        style={{
          position: "absolute",
          top: 420,
          left: 64,
          right: 64,
          bottom: 420,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <WordFlow slide={4} roles={rolesA} onCream={false} slice={[0, 20]} />
      </div>
      {/* Chip dua langkah (pengisi area kosong bawah, kata verbatim L5). */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 1350,
          display: "flex",
          justifyContent: "center",
          gap: 20,
        }}
      >
        <div
          style={{
            border: `2px solid ${RED}`,
            borderRadius: 999,
            padding: "16px 28px",
            fontFamily: SANS,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 2,
            color: RED,
            ...enterStyle(local, 140, 10),
          }}
        >
          KUNCI DULU
        </div>
        <div
          style={{
            border: `2px solid ${GREY}`,
            borderRadius: 999,
            padding: "16px 28px",
            fontFamily: SANS,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 2,
            color: PAPER,
            ...enterStyle(local, 150, 10),
          }}
        >
          HITUNG ULANG
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- */
export const Video38CacheStampede: React.FC = () => {
  const frame = useCurrentFrame();
  const slide = slideIndex(frame);
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      {slide === 0 && <Slide1 />}
      {slide === 1 && <Slide2 />}
      {slide === 2 && <Slide3 />}
      {slide === 3 && <Slide4 />}
      {slide === 4 && <Slide5 />}
    </AbsoluteFill>
  );
};
