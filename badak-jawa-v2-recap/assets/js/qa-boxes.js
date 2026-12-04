/* QA spasi: mengekspor kotak layar (piksel 1080×1920) untuk scripts/spacing_qa.py.
 *
 * Dipakai oleh komposisi:
 *   <script src="assets/js/qa-boxes.js"></script>   (setelah to3d.js)
 *   ... di dalam E.build((E) => { window.__E = E; QA.track3d(obj, {id, important}); ... });
 *
 * Yang diekspor dari DOM:
 *   data-qa="id"                     : elemen sebagai kotak (rect layar)
 *   data-qa-important                : konten penting, wajib di zona aman
 *   data-qa-container="id"           : kontainer; padding dihitung dari anak bertanda data-qa-inner
 *   data-qa-inner="id"               : anak di dalam kontainer (mengukur padding l, r, t, b)
 *   data-qa-row="id" data-qa-dir="row|col" data-qa-item="id"
 *                                    : item dalam baris atau kolom; gap dihitung antar item berurutan
 * Yang diekspor dari 3D:
 *   QA.track3d(obj, {id, important}) : bounding box objek, diproyeksikan ke layar lewat E.project.
 *       important bisa true/false atau fungsi (t) => bool. Pakai fungsi untuk konten yang hanya penting saat dibahas.
 */
(function () {
  let W = 1080, H = 1920;   // dibaca ulang saat collect(): skrip ini dimuat di <head>, sebelum #root ada
  function readSize() { const RT = document.querySelector('[data-composition-id="main"]'); W = +(RT && RT.dataset.width) || 1080; H = +(RT && RT.dataset.height) || 1920; }
  function hidden(el) { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) < 0.05) return true; } return false; }
  const registry3d = [];

  function track3d(obj, opt) { registry3d.push({ obj, id: opt.id, important: opt.important }); }

  function rectOf(el) { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }

  function collectDom() {
    const out = { containers: [], rows: [], important: [], boxes: [] };
    document.querySelectorAll('[data-qa]').forEach((el) => {
      if (hidden(el)) return;   // elemen tersembunyi atau belum masuk tidak diperiksa
      const b = { id: el.dataset.qa, ...rectOf(el) };
      // data-qa-oneline: caption dan teks lain yang wajib satu baris. Jumlah baris dihitung dari tinggi isi
      // (tinggi dikurangi padding atas dan bawah, dibagi line-height). Hasilnya dicek spacing_qa.py.
      if (el.hasAttribute('data-qa-oneline')) {
        const cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
        const inner = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);   // tinggi layout, tidak terpengaruh transform
        b.lines = Math.round(inner / lh);
      }
      out.boxes.push(b);
      if (el.hasAttribute('data-qa-important')) out.important.push(b);
    });
    document.querySelectorAll('[data-qa-container]').forEach((c) => {
      const id = c.dataset.qaContainer;
      const inner = [...document.querySelectorAll('[data-qa-inner]')].find((e) => e.dataset.qaInner === id);   // tanpa template literal di selector (aturan hyperframes)
      if (!inner) return;
      const cr = rectOf(c), ir = rectOf(inner);
      out.containers.push({ id, ...cr, pad: { l: ir.x - cr.x, r: cr.x + cr.w - (ir.x + ir.w), t: ir.y - cr.y, b: cr.y + cr.h - (ir.y + ir.h) } });
    });
    const rows = {};
    document.querySelectorAll('[data-qa-row]').forEach((el) => {
      const id = el.dataset.qaRow;
      rows[id] = rows[id] || { id, dir: el.dataset.qaDir || 'row', items: [] };
      rows[id].items.push({ id: el.dataset.qaItem || id, ...rectOf(el) });
    });
    out.rows = Object.values(rows);
    return out;
  }

  function visibleChain(o) { for (let n = o; n; n = n.parent) if (!n.visible) return false; return true; }

  function collect3d(E, t) {
    const out = { boxes: [], important: [] };
    if (!E || !E.project) return out;
    registry3d.forEach(({ obj, id, important }) => {
      if (!visibleChain(obj)) return;   // objek yang belum muncul tidak diperiksa
      obj.updateWorldMatrix(true, true);
      const box = new E.THREE.Box3().setFromObject(obj);
      if (box.isEmpty()) return;
      const pts = [];
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) pts.push(E.project(new E.THREE.Vector3(x, y, z)));
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const b = { id, x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
      out.boxes.push(b);
      const isImp = typeof important === 'function' ? important(t) : !!important;   // fungsi (t) untuk konten yang aktif saat itu saja
      if (isImp) out.important.push(b);
    });
    return out;
  }

  // Dipanggil oleh scripts/qa_collect.py pada setiap detik yang diperiksa.
  function collect(E, t) {
    readSize();
    const d = collectDom(), g = collect3d(E, t);
    return {
      t,
      containers: d.containers,
      rows: d.rows,
      important: [...d.important, ...g.important],
      boxes: [...d.boxes, ...g.boxes],
      canvas: { w: W, h: H },
    };
  }

  window.QA = { track3d, collect };
})();
