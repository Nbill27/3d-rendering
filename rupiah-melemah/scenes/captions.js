// Rupiah Melemah - burned-in subtitles with yellow word highlight.
// Data: window.CAPTIONS (captions_data.js, generated from whisper_vo.json +
// vo_measure.json). One phrase group at a time; the strip shows the phrase,
// the spoken word gets a yellow background. All flips are fromTo with
// immediateRender:false so any seek shows the correct state.
window.CAPTION_BUILD = function (tl) {
  const host = document.getElementById('captions');
  window.CAPTIONS.phrases.forEach(function (p, pi) {
    const group = document.createElement('div');
    group.id = 'cap' + pi;
    group.className = 'cap-group';
    const strip = document.createElement('div');
    strip.className = 'cap-strip';
    p.words.forEach(function (w, wi) {
      const span = document.createElement('span');
      span.id = 'cap' + pi + 'w' + wi;
      span.className = 'cap-word';
      span.textContent = w.t;
      strip.appendChild(span);
      if (wi < p.words.length - 1) strip.appendChild(document.createTextNode(' '));
      // Element reference (not a selector string): the tween must find its target.
      tl.fromTo(span,
        { backgroundColor: 'transparent' },
        { backgroundColor: '#FFD60A', duration: 0.12, ease: 'power1.out', immediateRender: false },
        w.start);
      tl.fromTo(span,
        { backgroundColor: '#FFD60A' },
        { backgroundColor: 'transparent', duration: 0.01, immediateRender: false },
        w.end);
    });
    group.appendChild(strip);
    host.appendChild(group);
    tl.set(group, { visibility: 'visible', immediateRender: false }, p.start);
    tl.fromTo(group, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'power2.out', immediateRender: false }, p.start);
    tl.fromTo(group, { scale: 0.92, y: 8 }, { scale: 1, y: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, p.start);
    tl.to(group, { opacity: 0, duration: 0.12, ease: 'power2.in', immediateRender: false }, Math.max(p.start, p.end - 0.12));
    tl.set(group, { visibility: 'hidden', immediateRender: false }, p.end);
  });
};
