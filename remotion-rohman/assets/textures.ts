// Tekstur canvas untuk "Rohman motivator" (adaptasi pola Bowo): kayu,
// plester, ubin, karpet, poster kata bijak, papan visi, kalender, peta,
// selimut, atap, rumput, tanah, jam dinding. Semua dari kode, tanpa
// gambar AI, tanpa brand, logo, atau URL.
import * as THREE from "three";
import { PAL, FONT } from "./palette";

type Ctx = CanvasRenderingContext2D;
const cache = new Map<string, THREE.CanvasTexture>();
function ctex(key: string, w: number, h: number, draw: (g: Ctx) => void, repeat?: [number, number]) {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  cache.set(key, t);
  return t;
}
function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function rr(g: Ctx, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
}
function txt(g: Ctx, s: string, x: number, y: number, size: number, color: string,
  align: CanvasTextAlign = "center", weight = 800) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${FONT}`;
  g.textAlign = align; g.textBaseline = "middle";
  g.fillText(s, x, y);
}

export const texWoodFloor = (rx = 3, ry = 3) => ctex(`rohman-wood${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(41);
  g.fillStyle = "#8A5A34"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    const tone = 0.9 + r() * 0.24;
    g.fillStyle = `rgb(${156 * tone | 0},${102 * tone | 0},${66 * tone | 0})`;
    g.fillRect(0, y, 512, 128);
    g.strokeStyle = "rgba(62,38,20,0.6)"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    const seam = r() * 512;
    g.beginPath(); g.moveTo(seam, y); g.lineTo(seam, y + 128); g.stroke();
    g.strokeStyle = "rgba(96,58,30,0.5)"; g.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      const gy = y + 12 + r() * 104;
      g.beginPath(); g.moveTo(0, gy);
      g.bezierCurveTo(150, gy + r() * 8 - 4, 350, gy + r() * 8 - 4, 512, gy);
      g.stroke();
    }
    g.fillStyle = "rgba(62,38,20,0.7)";
    g.beginPath(); g.ellipse(r() * 512, y + 30 + r() * 68, 9, 6, 0, 0, Math.PI * 2); g.fill();
  }
}, [rx, ry]);

export const texPlaster = (base = "#F7EAD0", rx = 2, ry = 1) => ctex(`rohman-plaster${base}${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(53);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(190,160,110,0.12)" : "rgba(255,252,240,0.16)";
    g.fillRect(r() * 512, r() * 512, 3, 3);
  }
  for (let i = 0; i < 6; i++) {
    const x = r() * 512, y = r() * 512, rad = 40 + r() * 90;
    const gr = g.createRadialGradient(x, y, 4, x, y, rad);
    gr.addColorStop(0, "rgba(180,148,98,0.15)"); gr.addColorStop(1, "rgba(180,148,98,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
}, [rx, ry]);

export const texTiles = (c1 = "#FFF6E2", c2 = "#7FC4B5", rx = 4, ry = 4) =>
  ctex(`rohman-tiles${c1}${c2}${rx}x${ry}`, 512, 512, (g) => {
    const n = 4, s = 512 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = (i + j) % 2 === 0 ? c1 : c2;
      g.fillRect(i * s, j * s, s, s);
      g.fillStyle = "rgba(255,255,255,0.22)";
      g.fillRect(i * s, j * s, s, 10);
      g.strokeStyle = "rgba(43,33,53,0.28)"; g.lineWidth = 4;
      g.strokeRect(i * s + 2, j * s + 2, s - 4, s - 4);
      g.fillStyle = "rgba(43,33,53,0.35)";
      g.beginPath(); g.arc(i * s + s / 2, j * s + s / 2, 7, 0, Math.PI * 2); g.fill();
    }
  }, [rx, ry]);

export const texCarpet = (base = "#B02E26") => ctex(`rohman-carpet${base}`, 512, 512, (g) => {
  const r = rng(67);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = PAL.mustard; g.lineWidth = 10;
  g.strokeRect(26, 26, 460, 460);
  g.lineWidth = 4; g.strokeRect(56, 56, 400, 400);
  g.fillStyle = PAL.mustard;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = 118 + i * 92, y = 118 + j * 92;
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
    g.fillRect(-20, -20, 40, 40);
    g.fillStyle = PAL.cream; g.fillRect(-9, -9, 18, 18);
    g.fillStyle = PAL.mustard;
    g.restore();
  }
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(0,0,0,0.10)" : "rgba(255,240,210,0.08)";
    g.fillRect(r() * 512, r() * 512, 3, 2);
  }
});

export const texBlanket = () => ctex("rohman-blanket", 512, 512, (g) => {
  g.fillStyle = PAL.teal; g.fillRect(0, 0, 512, 512);
  const cols = [PAL.mustard, PAL.cream, PAL.chili, PAL.tealLight];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = cols[i % cols.length];
    g.fillRect(0, i * 64 + 22, 512, 20);
  }
  g.strokeStyle = "rgba(20,84,75,0.55)"; g.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
});

export const texRoof = (rx = 4, ry = 2) => ctex(`rohman-roof${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(71);
  g.fillStyle = "#8A4632"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 6; row++) {
    const y = row * 86;
    for (let i = 0; i < 8; i++) {
      const tone = 0.88 + r() * 0.26;
      g.fillStyle = `rgb(${168 * tone | 0},${82 * tone | 0},${58 * tone | 0})`;
      g.beginPath();
      g.arc(i * 64 + 32 + (row % 2) * 32, y + 84, 34, Math.PI, 0);
      g.fill();
      g.strokeStyle = "rgba(70,32,20,0.55)"; g.lineWidth = 4; g.stroke();
    }
  }
}, [rx, ry]);

export const texGrass = (rx = 4, ry = 4) => ctex(`rohman-grass${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(83);
  g.fillStyle = "#5C8A46"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = r() > 0.5 ? "rgba(46,92,36,0.8)" : "rgba(140,190,100,0.8)";
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 8 - 4, y - 10 - r() * 12); g.stroke();
  }
}, [rx, ry]);

export const texDirt = (rx = 4, ry = 4) => ctex(`rohman-dirt${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(89);
  g.fillStyle = "#A87E52"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(120,84,48,0.5)" : "rgba(214,178,128,0.5)";
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, 4 + r() * 16, 3 + r() * 8, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
}, [rx, ry]);

/** Poster kamar Bowo: slogan self-love generik, hati besar. */

/** Poster promo makanan generik tanpa brand. */
export const texPosterPromo = () => ctex("rohman-poster-promo", 384, 512, (g) => {
  g.fillStyle = PAL.mustard; g.fillRect(0, 0, 384, 512);
  g.fillStyle = PAL.chili;
  for (let i = 0; i < 12; i++) {
    g.save(); g.translate(192, 215); g.rotate((i / 12) * Math.PI * 2);
    g.fillRect(-14, -250, 28, 90); g.restore();
  }
  g.fillStyle = "#FFFFFF"; g.strokeStyle = PAL.ink; g.lineWidth = 7;
  g.beginPath(); g.arc(192, 215, 128, 0, Math.PI * 2); g.fill(); g.stroke();
  txt(g, "PROMO", 192, 172, 66, PAL.chiliDark);
  txt(g, "HARI INI", 192, 238, 54, PAL.ink);
  txt(g, "beli 1 gratis 1", 192, 292, 34, PAL.tealDark);
  g.fillStyle = PAL.ink; rr(g, 42, 392, 300, 76, 18); g.fill();
  txt(g, "GAS SEKARANG", 192, 432, 33, PAL.mustardLight);
});

/** Papan menu kafe es kopi, generik. */
export const texMenuKafe = () => ctex("rohman-menu-kafe", 512, 640, (g) => {
  g.fillStyle = "#24382E"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = PAL.mustard; g.lineWidth = 8; g.strokeRect(18, 18, 476, 604);
  txt(g, "MENU KOPI", 256, 86, 58, PAL.mustardLight);
  g.strokeStyle = "rgba(255,243,220,0.6)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(70, 132); g.lineTo(442, 132); g.stroke();
  const items: [string, string][] = [
    ["Es Kopi Aren", "15rb"],
    ["Es Kopi Susu", "13rb"],
    ["Kopi Hitam", "10rb"],
    ["Es Teh Manis", "8rb"],
    ["Gorengan", "2rb"],
  ];
  items.forEach(([name, price], i) => {
    const y = 196 + i * 78;
    txt(g, name, 58, y, 34, "#FFF3DC", "left", 600);
    txt(g, price, 454, y, 36, PAL.mustardLight, "right");
    g.strokeStyle = "rgba(255,243,220,0.35)"; g.lineWidth = 2;
    g.setLineDash([2, 8]);
    g.beginPath(); g.moveTo(58, y + 34); g.lineTo(454, y + 34); g.stroke();
    g.setLineDash([]);
  });
  txt(g, "tambah gula? bisa banget", 256, 592, 30, PAL.tealLight, "center", 600);
});

/** Papan menu ayam geprek, generik. */
export const texMenuGeprek = () => ctex("rohman-menu-geprek", 512, 640, (g) => {
  g.fillStyle = "#FFF6E2"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = PAL.chili; g.fillRect(0, 0, 512, 128);
  txt(g, "AYAM GEPREK", 256, 66, 60, "#FFFFFF");
  const items: [string, string][] = [
    ["Geprek Level 1", "13rb"],
    ["Geprek Level 5", "15rb"],
    ["Geprek Level 10", "17rb"],
    ["Nasi Tambah", "5rb"],
    ["Es Teh Jumbo", "6rb"],
  ];
  items.forEach(([name, price], i) => {
    const y = 196 + i * 76;
    if (i === 2) { g.fillStyle = "rgba(226,72,61,0.14)"; rr(g, 34, y - 34, 444, 68, 16); g.fill(); }
    txt(g, name, 58, y, 36, PAL.ink, "left", 600);
    txt(g, price, 454, y, 36, PAL.chiliDark, "right");
  });
  g.fillStyle = PAL.mustard; rr(g, 86, 556, 340, 58, 16); g.fill();
  txt(g, "level 10 berani?", 256, 586, 34, PAL.ink);
});

/** Poster anatomi generik ruang dokter, tanpa label brand. */

export const texClock = () => ctex("rohman-clock", 256, 256, (g) => {
  g.fillStyle = "#FFFDF4"; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill();
  g.strokeStyle = PAL.ink; g.lineWidth = 8; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.strokeStyle = PAL.ink; g.lineWidth = i % 3 === 0 ? 9 : 4;
    g.beginPath();
    g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
    g.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112);
    g.stroke();
  }
  const hand = (a: number, len: number, w: number, col: string) => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round";
    g.beginPath(); g.moveTo(128, 128);
    g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); g.stroke();
  };
  hand(((2 + 47 / 60) / 12) * Math.PI * 2, 62, 13, PAL.ink); // jam 02.47, tidur berantakan
  hand((47 / 60) * Math.PI * 2, 92, 9, PAL.ink);
  hand((30 / 60) * Math.PI * 2, 100, 4, PAL.chili);
  g.fillStyle = PAL.chili; g.beginPath(); g.arc(128, 128, 11, 0, Math.PI * 2); g.fill();
});

/** Poster kata bijak generik untuk kamar Rohman. */
export const texPosterKataBijak = () => ctex("rohman-poster-kata-bijak", 384, 512, (g) => {
  g.fillStyle = "#FFF0D6"; g.fillRect(0, 0, 384, 512);
  g.fillStyle = PAL.mustard; g.fillRect(0, 0, 384, 92);
  txt(g, "KATA BIJAK", 192, 48, 44, "#FFFFFF");
  txt(g, "DISIPLIN", 192, 168, 62, PAL.chiliDark);
  txt(g, "adalah jembatan", 192, 238, 34, PAL.ink, "center", 600);
  txt(g, "antara target", 192, 284, 34, PAL.ink, "center", 600);
  txt(g, "dan hasil", 192, 330, 34, PAL.ink, "center", 600);
  g.fillStyle = PAL.teal; rr(g, 72, 380, 240, 58, 16); g.fill();
  txt(g, "MULAI HARI INI", 192, 410, 30, "#FFFFFF");
  txt(g, "- Rohman", 300, 478, 28, "#7A6F5C", "center", 600);
});
/** Papan visi: target bisnis, panah naik, catatan tempel. */
export const texPapanVisi = () => ctex("rohman-papan-visi", 640, 512, (g) => {
  g.fillStyle = "#FFFDF4"; g.fillRect(0, 0, 640, 512);
  txt(g, "VISI BESAR", 320, 52, 52, PAL.tealDark);
  g.strokeStyle = PAL.chili; g.lineWidth = 12; g.lineCap = "round";
  g.beginPath(); g.moveTo(70, 400); g.lineTo(220, 320); g.lineTo(340, 350); g.lineTo(540, 150); g.stroke();
  g.fillStyle = PAL.chili;
  g.beginPath(); g.moveTo(540, 128); g.lineTo(566, 196); g.lineTo(498, 182); g.closePath(); g.fill();
  const notes: [number, number, string, string][] = [
    [70, 120, PAL.mustardLight, "100 cabang"], [300, 110, "#BFE3D8", "tim besar"],
    [470, 300, "#F6C6C0", "go internasional"], [120, 420, "#D9E2F2", "mulai kapan?"],
  ];
  for (const [x, y, col, label] of notes) {
    g.fillStyle = col; rr(g, x, y, 150, 74, 10); g.fill();
    txt(g, label, x + 75, y + 38, 25, PAL.ink, "center", 700);
  }
});
/** Papan coretan seribu teori. */
export const texPapanCoretan = () => ctex("rohman-papan-coretan", 640, 512, (g) => {
  g.fillStyle = "#FFFDF4"; g.fillRect(0, 0, 640, 512);
  txt(g, "1000 TEORI SUKSES", 320, 48, 44, PAL.ink);
  const cols = [PAL.chili, PAL.teal, PAL.mustard, "#7A5AA8"];
  const words = ["mindset", "disiplin", "konsisten", "branding", "investasi", "networking", "passive income", "scale up", "personal brand", "hustle"];
  words.forEach((w, i) => {
    const x = 40 + (i % 3) * 205; const y = 110 + Math.floor(i / 3) * 92;
    g.strokeStyle = cols[i % 4]; g.lineWidth = 5;
    rr(g, x, y, 185, 64, 30); g.stroke();
    txt(g, w, x + 92, y + 34, w.length > 12 ? 24 : 29, cols[i % 4], "center", 700);
  });
  g.strokeStyle = PAL.chili; g.lineWidth = 8;
  g.beginPath(); g.moveTo(90, 470); g.lineTo(550, 470); g.stroke();
  txt(g, "praktik: 0", 320, 492, 30, PAL.chiliDark);
});
/** Kalender dinding dua tahun berlalu. */
export const texKalender = () => ctex("rohman-kalender", 384, 512, (g) => {
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 384, 512);
  g.fillStyle = PAL.chili; g.fillRect(0, 0, 384, 96);
  txt(g, "KALENDER", 192, 50, 44, "#FFFFFF");
  txt(g, "dua tahun riset", 192, 138, 32, "#7A6F5C", "center", 600);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
    const x = 30 + c * 48; const y = 180 + r * 56;
    g.fillStyle = r === 4 && c > 3 ? "#FFF0D6" : "#F3E4C6";
    rr(g, x, y, 40, 44, 8); g.fill();
    txt(g, String(r * 7 + c + 1), x + 20, y + 24, 22, PAL.ink, "center", 700);
    if (!(r === 4 && c > 3)) {
      g.strokeStyle = PAL.chili; g.lineWidth = 5;
      g.beginPath(); g.moveTo(x + 6, y + 6); g.lineTo(x + 34, y + 38); g.stroke();
    }
  }
});
/** Peta dunia sederhana terbaca sebagai peta untuk visi internasional. */
export const texPetaDunia = () => ctex("rohman-peta-dunia", 640, 420, (g) => {
  g.fillStyle = "#BFE0EE"; g.fillRect(0, 0, 640, 420);
  g.fillStyle = PAL.leaf;
  const blob = (pts: [number, number][]) => {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    pts.slice(1).forEach(([x, y]) => g.lineTo(x, y));
    g.closePath(); g.fill();
  };
  blob([[40,90],[170,60],[220,120],[180,190],[120,210],[90,280],[60,220],[36,150]]); // Amerika
  blob([[280,80],[360,60],[400,110],[370,160],[330,150],[300,190],[330,300],[370,340],[340,380],[300,300],[280,200]]); // Eropa Afrika
  blob([[400,70],[560,60],[600,130],[540,190],[500,160],[470,240],[430,210],[410,140]]); // Asia
  blob([[500,300],[580,290],[600,340],[540,370],[505,345]]); // Australia
  g.fillStyle = PAL.chili;
  [[150,150],[340,130],[480,170],[545,330]].forEach(([x,y]) => {
    g.beginPath(); g.arc(x, y, 13, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    g.fillStyle = PAL.chili;
  });
  txt(g, "VISI INTERNASIONAL", 320, 396, 30, PAL.tealDark);
});
