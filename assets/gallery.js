/* Galeria "Veja o sistema por dentro": abas + lightbox acessível */
(function () {
  'use strict';
  var sec = document.getElementById('sistema');
  if (!sec) return;
  var tabs = [].slice.call(sec.querySelectorAll('.shots-tab'));
  var panels = [].slice.call(sec.querySelectorAll('.shot-panel'));
  var data = panels.map(function (p) {
    var b = p.querySelector('.shot-open');
    return { id: p.getAttribute('data-shot'), full: b.getAttribute('data-full'), title: p.querySelector('h3').textContent, cap: p.querySelector('.shot-cap p').textContent, alt: p.querySelector('img').alt };
  });
  var cur = 0;
  sec.classList.add('js');

  function select(i, focusTab) {
    cur = (i + panels.length) % panels.length;
    tabs.forEach(function (t, k) {
      var on = k === cur;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (focusTab) tabs[cur].focus();
    var t = tabs[cur];
    if (t.scrollIntoView) { try { t.parentNode.scrollTo({ left: t.offsetLeft - 24, behavior: 'smooth' }); } catch (e) {} }
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { select(k); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); select(cur + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); select(cur - 1, true); }
      else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
      else if (e.key === 'End') { e.preventDefault(); select(panels.length - 1, true); }
    });
  });
  sec.querySelectorAll('[data-shot-step]').forEach(function (b) {
    b.addEventListener('click', function () { select(cur + parseInt(b.getAttribute('data-shot-step'), 10)); });
  });
  select(0);

  /* ---------- Lightbox ---------- */
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Imagem ampliada do sistema');
  lb.innerHTML =
    '<div class="lb-top"><span class="lb-title" id="lb-title"></span><span class="lb-count" aria-live="polite"></span>' +
    '<button type="button" class="lb-btn lb-close" aria-label="Fechar (Esc)">&#10005;</button></div>' +
    '<div class="lb-body"><button type="button" class="lb-btn lb-side lb-prev" aria-label="Imagem anterior">&#8249;</button>' +
    '<img alt=""><button type="button" class="lb-btn lb-side lb-next" aria-label="Próxima imagem">&#8250;</button></div>' +
    '<div class="lb-cap"></div><div class="lb-hint">Toque ou clique na imagem para ampliar ou reduzir. Esc fecha.</div>';
  document.body.appendChild(lb);
  var img = lb.querySelector('img'), body = lb.querySelector('.lb-body');
  var title = lb.querySelector('.lb-title'), count = lb.querySelector('.lb-count'), cap = lb.querySelector('.lb-cap');
  var closeBtn = lb.querySelector('.lb-close'), prevB = lb.querySelector('.lb-prev'), nextB = lb.querySelector('.lb-next');
  var idx = 0, lastFocus = null;

  function show(i) {
    idx = (i + data.length) % data.length;
    var d = data[idx];
    body.classList.remove('zoomed');
    img.src = d.full; img.alt = d.alt;
    title.textContent = d.title; cap.textContent = d.cap + ' Dados de pacientes ocultados (LGPD).';
    count.textContent = (idx + 1) + ' / ' + data.length;
    body.scrollTop = 0; body.scrollLeft = 0;
  }
  function open(id, trigger) {
    var i = 0; data.forEach(function (d, k) { if (d.id === id) i = k; });
    lastFocus = trigger || document.activeElement;
    show(i); lb.classList.add('open'); document.body.classList.add('lb-lock');
    closeBtn.focus();
  }
  function close() {
    lb.classList.remove('open'); document.body.classList.remove('lb-lock'); img.removeAttribute('src');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  img.addEventListener('click', function () { body.classList.toggle('zoomed'); });
  closeBtn.addEventListener('click', close);
  prevB.addEventListener('click', function () { show(idx - 1); });
  nextB.addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target === body) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { show(idx - 1); }
    else if (e.key === 'ArrowRight') { show(idx + 1); }
    else if (e.key === 'Tab') { /* prende o foco no diálogo */
      var f = [closeBtn, prevB, nextB], p = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(p + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  // swipe no celular
  var sx = null;
  body.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 && !body.classList.contains('zoomed') ? e.touches[0].clientX : null; }, { passive: true });
  body.addEventListener('touchend', function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 60) show(idx + (dx < 0 ? 1 : -1));
  });
  document.querySelectorAll('[data-open-shot]').forEach(function (el) {
    el.addEventListener('click', function () { open(el.getAttribute('data-open-shot'), el); });
  });
})();
