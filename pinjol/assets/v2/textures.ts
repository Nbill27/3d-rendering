// Tekstur canvas BARU (library v2): kayu, plester, ubin, tanah, atap,
// selimut, poster, papan menu, kalender. Semua digambar kode, tanpa gambar AI.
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
// rng deterministik supaya tekstur sama tiap render
function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

export const texWoodFloor = (rx = 3, ry = 3) => ctex(`woodfloor${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(11);
  g.fillStyle = "#8A5A34"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    const tone = 0.88 + r() * 0.28;
    g.fillStyle = `rgb(${138 * tone | 0},${90 * tone | 0},${52 * tone | 0})`;
    g.fillRect(0, y, 512, 128);
    g.strokeStyle = "rgba(60,36,18,0.55)"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    const seam = r() * 512;
    g.beginPath(); g.moveTo(seam, y); g.lineTo(seam, y + 128); g.stroke();
    g.strokeStyle = "rgba(90,55,28,0.5)"; g.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      const gy = y + 12 + r() * 104;
      g.beginPath(); g.moveTo(0, gy);
      g.bezierCurveTo(150, gy + r() * 8 - 4, 350, gy + r() * 8 - 4, 512, gy);
      g.stroke();
    }
    g.fillStyle = "rgba(60,36,18,0.7)";
    g.beginPath(); g.ellipse(r() * 512, y + 30 + r() * 68, 9, 6, 0, 0, Math.PI * 2); g.fill();
  }
}, [rx, ry]);

export const texPlaster = (base = "#F0E4C8", rx = 2, ry = 1) => ctex(`plaster${base}${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(23);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(180,155,110,0.13)" : "rgba(255,252,240,0.16)";
    g.fillRect(r() * 512, r() * 512, 3, 3);
  }
  for (let i = 0; i < 7; i++) { // noda lembap halus
    const x = r() * 512, y = r() * 512, rad = 40 + r() * 90;
    const gr = g.createRadialGradient(x, y, 4, x, y, rad);
    gr.addColorStop(0, "rgba(170,140,95,0.16)"); gr.addColorStop(1, "rgba(170,140,95,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
}, [rx, ry]);

export const texTiles = (c1 = "#E8DCC0", c2 = "#7A9A6B", rx = 4, ry = 4) => ctex(`tiles${c1}${c2}${rx}x${ry}`, 512, 512, (g) => {
  const n = 4, s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = (i + j) % 2 === 0 ? c1 : c2;
    g.fillRect(i * s, j * s, s, s);
    g.fillStyle = "rgba(255,255,255,0.16)";
    g.fillRect(i * s + 6, j * s + 6, s - 12, 14);
    g.strokeStyle = "rgba(90,75,55,0.65)"; g.lineWidth = 6;
    g.strokeRect(i * s, j * s, s, s);
    // motif bunga kecil di ubin hijau
    if ((i + j) % 2 === 1) {
      g.fillStyle = "rgba(243,233,210,0.8)";
      for (let p = 0; p < 5; p++) {
        const a = p / 5 * Math.PI * 2;
        g.beginPath();
        g.ellipse(i * s + s / 2 + Math.cos(a) * 16, j * s + s / 2 + Math.sin(a) * 16, 11, 7, a, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
}, [rx, ry]);

export const texDirt = (rx = 4, ry = 4) => ctex(`dirt${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(37);
  g.fillStyle = "#9A7A52"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const t = r();
    g.fillStyle = t > 0.66 ? "rgba(122,92,58,0.5)" : t > 0.33 ? "rgba(178,148,102,0.5)" : "rgba(90,66,40,0.45)";
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 10, 2 + r() * 6, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 60; i++) { // kerikil
    g.fillStyle = "rgba(200,190,170,0.8)";
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 5, 3 + r() * 4, 0, 0, Math.PI * 2); g.fill();
  }
}, [rx, ry]);

export const texGrass = (rx = 4, ry = 4) => ctex(`grass${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(41);
  g.fillStyle = "#55763C"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    g.strokeStyle = r() > 0.5 ? "rgba(110,150,75,0.8)" : "rgba(62,92,44,0.8)";
    g.lineWidth = 2.5;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 8 - 4, y - 8 - r() * 12); g.stroke();
  }
}, [rx, ry]);

export const texRoof = (rx = 4, ry = 2) => ctex(`roof${rx}x${ry}`, 512, 512, (g) => {
  const r = rng(53);
  g.fillStyle = "#8A4A34"; g.fillRect(0, 0, 512, 512);
  const rows = 6, cols = 8, w = 512 / cols, h = 512 / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const tone = 0.85 + r() * 0.35;
    g.fillStyle = `rgb(${150 * tone | 0},${80 * tone | 0},${54 * tone | 0})`;
    g.beginPath();
    g.roundRect(i * w + 3, j * h + 3, w - 6, h + 14, 16);
    g.fill();
    g.fillStyle = "rgba(0,0,0,0.28)";
    g.fillRect(i * w + 3, j * h + h - 8, w - 6, 12);
    g.fillStyle = "rgba(255,220,190,0.25)";
    g.fillRect(i * w + 10, j * h + 8, 10, h - 16);
  }
}, [rx, ry]);

export const texBlanket = () => ctex("blanket", 512, 512, (g) => {
  g.fillStyle = "#3E6B7A"; g.fillRect(0, 0, 512, 512);
  const cols = ["#F28C1E", "#F3E9D2", "#C0392B", "#F3E9D2"];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = cols[i % 4];
    g.fillRect(0, i * 64 + 22, 512, i % 2 ? 10 : 20);
  }
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3;
  for (let x = 32; x < 512; x += 64) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
  }
});

export const texBamboo = (rx = 3, ry = 1) => ctex(`bamboo${rx}x${ry}`, 512, 256, (g) => {
  const r = rng(67);
  g.fillStyle = "#6E7A4A"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 12; i++) {
    const x = i * 44;
    const tone = 0.85 + r() * 0.3;
    g.fillStyle = `rgb(${150 * tone | 0},${160 * tone | 0},${95 * tone | 0})`;
    g.fillRect(x + 3, 0, 38, 256);
    g.fillStyle = "rgba(255,255,230,0.35)"; g.fillRect(x + 10, 0, 9, 256);
    g.fillStyle = "rgba(70,80,45,0.8)";
    g.fillRect(x + 3, 60 + (i % 3) * 60, 38, 8);
    g.fillRect(x + 3, 190 + (i % 2) * 40, 38, 8);
  }
}, [rx, ry]);

export const texStone = (rx = 2, ry = 1) => ctex(`stone${rx}x${ry}`, 512, 256, (g) => {
  const r = rng(71);
  g.fillStyle = "#6E6A60"; g.fillRect(0, 0, 512, 256);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
    const tone = 0.8 + r() * 0.45;
    g.fillStyle = `rgb(${140 * tone | 0},${134 * tone | 0},${120 * tone | 0})`;
    g.beginPath();
    g.roundRect(i * 86 + (j % 2) * 40 - 20, j * 64 + 5, 78, 54, 18);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.fillRect(i * 86 + (j % 2) * 40 - 8, j * 64 + 12, 54, 10);
  }
}, [rx, ry]);

function txt(g: Ctx, s: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = "center") {
  g.fillStyle = color;
  g.font = `800 ${size}px ${FONT}`;
  g.textAlign = align; g.textBaseline = "middle";
  g.fillText(s, x, y);
}

export const texPosterSenja = () => ctex("poster", 384, 512, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, PAL.skyDuskTop); grad.addColorStop(0.62, "#C96A5A"); grad.addColorStop(1, PAL.skyDuskLow);
  g.fillStyle = grad; g.fillRect(0, 0, 384, 512);
  g.fillStyle = "#FFE3A3";
  g.beginPath(); g.arc(192, 300, 64, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#3B3355";
  g.beginPath(); g.moveTo(0, 512); g.lineTo(110, 330); g.lineTo(230, 512); g.closePath(); g.fill();
  g.fillStyle = "#2A2440";
  g.beginPath(); g.moveTo(150, 512); g.lineTo(300, 356); g.lineTo(384, 452); g.lineTo(384, 512); g.closePath(); g.fill();
  g.strokeStyle = "#FFF"; g.lineWidth = 4; g.lineCap = "round";
  for (const [x, y] of [[90, 110], [150, 80], [270, 130]] as const) {
    g.beginPath(); g.moveTo(x - 18, y); g.quadraticCurveTo(x - 6, y - 12, x, y);
    g.quadraticCurveTo(x + 6, y - 12, x + 18, y); g.stroke();
  }
  txt(g, "SENJA", 192, 452, 44, "#FFF");
  g.strokeStyle = "#FFF"; g.lineWidth = 10; g.strokeRect(8, 8, 368, 496);
});

export const texMenuKafe = () => ctex("menuKafe", 512, 640, (g) => {
  g.fillStyle = "#2A2F3A"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = PAL.orange; g.lineWidth = 8; g.strokeRect(18, 18, 476, 604);
  txt(g, "MENU", 256, 86, 64, PAL.orange);
  g.strokeStyle = "rgba(243,233,210,0.6)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(70, 140); g.lineTo(442, 140); g.stroke();
  const items: [string, string][] = [
    ["Kopi susu", "18 rb"], ["Kopi hitam", "12 rb"], ["Es teh", "8 rb"],
    ["Roti bakar", "15 rb"], ["Indomie telur", "14 rb"], ["Gorengan", "5 rb"],
  ];
  items.forEach(([name, price], i) => {
    const y = 205 + i * 68;
    txt(g, name, 66, y, 38, "#F3E9D2", "left");
    txt(g, price, 446, y, 38, PAL.orange, "right");
    g.fillStyle = "rgba(243,233,210,0.45)";
    for (let x = 300; x < 372; x += 16) { g.beginPath(); g.arc(x, y + 10, 3, 0, Math.PI * 2); g.fill(); }
  });
});

export const texKalender = () => ctex("kalender", 512, 640, (g) => {
  g.fillStyle = "#FFFDF6"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = PAL.red; g.fillRect(0, 0, 512, 104);
  txt(g, "KALENDER", 256, 54, 52, "#FFF");
  const days = ["S", "S", "R", "K", "J", "S", "M"];
  days.forEach((d, i) => txt(g, d, 52 + i * 68, 146, 32, "#7A6F5C"));
  let n = 1;
  for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) {
    if (n > 31) break;
    const x = 52 + col * 68, y = 208 + row * 82;
    const due = [5, 12, 19, 26].includes(n);
    if (due) {
      g.strokeStyle = PAL.red; g.lineWidth = 7;
      g.beginPath(); g.ellipse(x, y, 30, 34, 0, 0, Math.PI * 2); g.stroke();
    }
    txt(g, String(n), x, y, 38, due ? PAL.red : PAL.ink);
    n++;
  }
  txt(g, "lingkaran merah = jatuh tempo", 256, 606, 27, PAL.red);
});

export const texKuitansi = (label = "TAGIHAN") => ctex(`kuitansi${label}`, 384, 512, (g) => {
  g.fillStyle = "#FFFDF6"; g.fillRect(0, 0, 384, 512);
  g.fillStyle = PAL.orange; g.fillRect(0, 0, 384, 76);
  txt(g, label, 192, 40, 40, "#FFF");
  g.fillStyle = "#B9AE94";
  for (let i = 0; i < 7; i++) g.fillRect(44, 130 + i * 44, 296 - (i % 3) * 60, 16);
  g.strokeStyle = PAL.red; g.lineWidth = 6;
  g.save(); g.translate(192, 428); g.rotate(-0.14);
  g.strokeRect(-118, -34, 236, 68);
  txt(g, "BELUM LUNAS", 0, 2, 36, PAL.red);
  g.restore();
});

export const texClock = () => ctex("clock", 256, 256, (g) => {
  g.fillStyle = "#FFFDF6";
  g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2); g.fill();
  g.strokeStyle = PAL.ink; g.lineWidth = 10; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    g.fillStyle = PAL.ink;
    g.beginPath();
    g.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, i % 3 === 0 ? 8 : 4.5, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = PAL.ink; g.lineCap = "round";
  g.lineWidth = 13;
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 52, 128 - 40); g.stroke();
  g.lineWidth = 9;
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 14, 128 - 86); g.stroke();
  g.strokeStyle = PAL.red; g.lineWidth = 5;
  g.beginPath(); g.moveTo(128, 148); g.lineTo(128 + 66, 128 + 52); g.stroke();
  g.fillStyle = PAL.orange;
  g.beginPath(); g.arc(128, 128, 11, 0, Math.PI * 2); g.fill();
});
