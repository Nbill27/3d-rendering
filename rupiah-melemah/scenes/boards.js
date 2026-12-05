// Rupiah Melemah - board data + build (flat 2D collage, @1menit.kejadian grammar).
// One board = one idea, hard cut between boards (clip windows), elements pop in
// staggered inside the board. All entrances are fromTo with immediateRender:false
// so any seek (snapshot or render) shows the correct state; CSS opacity:0 is the
// pre-entrance state. Zero em dash in all on-screen text.
// SAFE ZONES (hyperframes check, 2026-12-05): all content inside x 170-860 and
// y 350-1100 (TikTok/Shorts right rail + top UI); giant numbers sized so the
// widest is ~570 px. Top tapes sit at y 350, never higher.
window.BOARDS = [
  { id: 'b1', start: 0, end: 7.78, edge: 'left red', elements: [
    { id: 'b1e1', t: 0, y: 460, rot: 0, static: true, html: '<div class="num" style="font-size:200px">18.400</div>' },
    { id: 'b1e2', t: 1.70, y: 760, rot: -1.5, html: '<div class="tape" style="font-size:42px">UNTUK 1 DOLAR AMERIKA</div>' },
    { id: 'b1e3', t: 3.80, y: 330, rot: 1.5, html: '<div class="tape tape-red" style="font-size:72px">REKOR TERLEMAH</div>' },
    { id: 'b1e4', t: 5.30, y: 1000, rot: -1, html: '<div class="strip" style="font-size:44px">TEMBUS 2 DESEMBER 2026</div>' },
    { id: 'b1e5', t: 5.30, y: 1080, rot: 0, html: '<div class="label" style="font-size:30px">REUTERS &middot; 2 DES 2026</div>' },
  ]},
  { id: 'b2', start: 7.78, end: 11.04, edge: 'right kraft', elements: [
    { id: 'b2e1', t: 7.90, y: 350, rot: -1, html: '<div class="tape" style="font-size:68px">PENUTUPAN JUMAT</div>' },
    { id: 'b2e2', t: 9.40, y: 500, rot: 0, html: '<div class="num" style="font-size:200px">18.411</div>' },
    { id: 'b2e3', t: 7.90, y: 1080, rot: 0, html: '<div class="label" style="font-size:30px">BLOOMBERG &middot; 4 DES 2026</div>' },
  ]},
  { id: 'b3', start: 11.04, end: 17.00, edge: 'right red', elements: [
    { id: 'b3e1', t: 15.70, y: 350, rot: 1, html: '<div class="tape" style="font-size:64px">TERBURUK SE-ASIA 2026</div>' },
    { id: 'b3e2', t: 11.20, y: 470, rot: -1, html: '<div class="card"><div class="card-label" style="font-size:44px">SETAHUN LALU</div><div class="card-num" style="font-size:150px">16.621</div></div>' },
    { id: 'b3e3', t: 13.00, y: 740, rot: 1, html: '<div class="card"><div class="card-label" style="font-size:44px">SEKARANG</div><div class="card-num num-red" style="font-size:150px">18.400</div></div>' },
    { id: 'b3e4', t: 14.60, y: 1010, rot: -1, html: '<div class="tape tape-red" style="font-size:42px">MELEMAH LEBIH DARI 10%</div>' },
  ]},
  { id: 'b4', start: 17.00, end: 24.14, edge: 'left kraft', elements: [
    { id: 'b4e1', t: 17.20, y: 350, rot: -1.5, html: '<div class="tape" style="font-size:68px">KENAPA BISA BEGINI?</div>' },
    { id: 'b4e2', t: 19.10, y: 480, rot: 0, html: '<div class="num" style="font-size:260px">$</div>' },
    { id: 'b4e3', t: 19.50, y: 780, rot: 1, html: '<div class="tape" style="font-size:40px">DOLAR AMERIKA MENGUAT</div>' },
    { id: 'b4e4', t: 21.60, y: 900, rot: -1, html: '<div class="strip" style="font-size:38px">JELANG RAPAT BANK SENTRAL AS</div>' },
    { id: 'b4e5', t: 22.60, y: 1010, rot: 1, html: '<div class="tape tape-red" style="font-size:52px">8-9 DESEMBER 2026</div>' },
  ]},
  { id: 'b5', start: 24.14, end: 32.28, edge: 'left red', elements: [
    { id: 'b5e1', t: 24.70, y: 350, rot: 1, html: '<div class="tape" style="font-size:68px">MINYAK DUNIA</div>' },
    { id: 'b5e2', t: 25.50, y: 470, rot: 0, html: '<div class="num num-red" style="font-size:200px">US$96</div>' },
    { id: 'b5e3', t: 26.40, y: 720, rot: -1, html: '<div class="strip" style="font-size:48px">DI ATAS 96 DOLAR PER BAREL</div>' },
    { id: 'b5e4', t: 27.40, y: 830, rot: 1, html: '<div class="tape" style="font-size:54px">UANG ASING KELUAR</div>' },
    { id: 'b5e5', t: 30.40, y: 950, rot: -1, html: '<div class="num num-red" style="font-size:92px">Rp98 TRILIUN</div>' },
  ]},
  { id: 'b6', start: 32.28, end: 42.56, edge: 'right kraft', elements: [
    { id: 'b6e1', t: 33.00, y: 350, rot: -1, html: '<div class="tape" style="font-size:60px">DAMPAKNYA DI DAPUR</div>' },
    { id: 'b6e2', t: 36.00, y: 470, rot: 1, html: '<div class="card"><div class="card-label" style="font-size:44px">KEDELAI IMPOR / KG</div><div class="card-num num-red" style="font-size:140px">Rp12.500</div></div>' },
    { id: 'b6e3', t: 38.50, y: 790, rot: -1.5, html: '<div class="tape tape-red" style="font-size:64px">TAHU TEMPE MOGOK</div>' },
    { id: 'b6e4', t: 40.60, y: 920, rot: 1, html: '<div class="strip" style="font-size:52px">8-10 DESEMBER 2026</div>' },
    { id: 'b6e5', t: 38.50, y: 1030, rot: 0, html: '<div class="label" style="font-size:30px">JAWA BARAT &middot; &gt;200 PABRIK</div>' },
  ]},
  { id: 'b7', start: 42.56, end: 47.76, edge: 'right red', elements: [
    { id: 'b7e1', t: 43.10, y: 350, rot: 1, html: '<div class="tape" style="font-size:68px">KATA ANALIS</div>' },
    { id: 'b7e2', t: 45.80, y: 480, rot: 0, html: '<div class="num" style="font-size:200px">18.600</div>' },
    { id: 'b7e3', t: 46.20, y: 740, rot: -1, html: '<div class="strip" style="font-size:52px">AKHIR TAHUN 2026</div>' },
    { id: 'b7e4', t: 46.60, y: 860, rot: 1, html: '<div class="strip" style="font-size:38px"><span style="color:#C8322A">19.500</span> AKHIR 2027 &middot; MIRAE ASSET</div>' },
  ]},
  { id: 'b8', start: 47.76, end: 53.00, edge: 'left kraft', elements: [
    { id: 'b8e1', t: 48.00, y: 350, rot: -1, html: '<div class="tape" style="font-size:68px">MENURUT KAMU?</div>' },
    { id: 'b8e2', t: 48.60, y: 480, rot: 0.5, html: '<div class="green-card" style="font-size:64px">BALIK MENGUAT<br>ATAU MAKIN MELEMAH?</div>' },
    { id: 'b8e3', t: 50.20, y: 780, rot: -1, html: '<div class="strip" style="font-size:56px">TULIS DI KOMENTAR</div>' },
    { id: 'b8e4', t: 50.60, y: 900, rot: 0, html: '<div class="pill" style="font-size:44px">INFOIN AJA</div>' },
  ]},
];

// Build board DOM + register entrance tweens on the main timeline.
// Pop/scale-in <0.5 s, ease back.out(1.4), stagger per element (reference grammar).
window.BOARD_BUILD = function (tl) {
  const root = document.getElementById('root');
  window.BOARDS.forEach(function (b) {
    const board = document.createElement('div');
    board.id = b.id;
    board.className = 'board clip';
    board.setAttribute('data-start', String(b.start));
    board.setAttribute('data-duration', String((b.end - b.start).toFixed(2)));
    board.setAttribute('data-track-index', '1');
    const parts = b.edge.split(' ');
    const strip = document.createElement('div');
    strip.className = 'edge-strip ' + parts[0] + ' edge-' + parts[1];
    board.appendChild(strip);
    root.appendChild(board);
    b.elements.forEach(function (e) {
      const el = document.createElement('div');
      el.id = e.id;
      el.className = 'el';
      el.style.top = e.y + 'px';
      // Rotated elements' axis-aligned bbox extends ~2 px past the frame edge
      // (rotation artifact, not a real overflow): narrow opt-out, documented.
      el.setAttribute('data-layout-allow-overflow', 'true');
      el.innerHTML = e.html;
      board.appendChild(el);
      if (e.static) {
        // Frame 0 must already show the hook number (thumbnail + first_frame_empty):
        // no entrance tween, visible from t=0.
        el.style.opacity = '1';
        return;
      }
      // Element reference (not a selector string): the tween must find its target
      // even when the board was just appended.
      tl.fromTo(el,
        { scale: 0.6, opacity: 0, rotation: e.rot },
        { scale: 1, opacity: 1, rotation: e.rot, duration: 0.4, ease: 'back.out(1.4)', immediateRender: false },
        e.t);
    });
  });
};
