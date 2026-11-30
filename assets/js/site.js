/* FluffPivot: copy link, tap to zoom, arrow keys, archive filters. No tracking. */
(function () {
  // Copy link
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var label = btn.querySelector('[data-copy-label]');
      function done(ok) {
        label.textContent = ok ? 'Copied' : 'Press Ctrl+C to copy';
        setTimeout(function () { label.textContent = 'Copy link'; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
      } else {
        var t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(t); done(ok);
      }
    });
  });

  // Tap a panel to zoom (phones)
  document.querySelectorAll('[data-zoom] .panel').forEach(function (img) {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', function () {
      var box = document.createElement('div'); box.className = 'lightbox'; box.setAttribute('role', 'dialog');
      var big = document.createElement('img'); big.src = img.src; big.alt = img.alt;
      var close = document.createElement('button'); close.type = 'button'; close.textContent = '×'; close.setAttribute('aria-label', 'Close');
      function shut() { document.removeEventListener('keydown', onKey); box.remove(); }
      function onKey(e) { if (e.key === 'Escape') shut(); }
      box.addEventListener('click', shut); document.addEventListener('keydown', onKey);
      box.appendChild(big); box.appendChild(close); document.body.appendChild(box);
    });
  });

  // Arrow keys move between strips
  var prev = document.querySelector('.stickybar a[rel="prev"]'), next = document.querySelector('.stickybar a[rel="next"]');
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || /input|textarea|select/i.test((e.target.tagName || ''))) return;
    if (e.key === 'ArrowLeft' && prev) location.href = prev.href;
    if (e.key === 'ArrowRight' && next) location.href = next.href;
  });

  // Archive: filters and sort
  var grid = document.getElementById('grid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    var state = { who: '', kind: '', order: 'new' };
    var q = (location.search.match(/[?&]who=([a-z]+)/) || [])[1];
    if (q) state.who = q;
    function paint() {
      var shown = 0;
      cards.forEach(function (c) {
        var okW = !state.who || (' ' + c.dataset.characters + ' ').indexOf(' ' + state.who + ' ') > -1;
        var okK = !state.kind || c.dataset.kind === state.kind;
        c.hidden = !(okW && okK); if (!c.hidden) shown++;
      });
      document.querySelectorAll('.chips').forEach(function (g) {
        g.querySelectorAll('.chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.value === state[g.dataset.group])); });
      });
      var count = document.getElementById('count'); if (count) count.textContent = shown + ' strip' + (shown === 1 ? '' : 's');
      var none = document.getElementById('none');
      if (none && cards.length) { none.hidden = shown > 0; none.textContent = 'No strips match.'; }
      document.getElementById('sort-new').setAttribute('aria-pressed', String(state.order === 'new'));
      document.getElementById('sort-old').setAttribute('aria-pressed', String(state.order === 'old'));
    }
    function sort() {
      cards.sort(function (a, b) { return (state.order === 'new' ? -1 : 1) * (a.dataset.date - b.dataset.date); })
           .forEach(function (c) { grid.appendChild(c); });
    }
    document.querySelectorAll('.chips').forEach(function (g) {
      g.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; state[g.dataset.group] = b.dataset.value; paint(); });
    });
    document.getElementById('sort-new').addEventListener('click', function () { state.order = 'new'; sort(); paint(); });
    document.getElementById('sort-old').addEventListener('click', function () { state.order = 'old'; sort(); paint(); });
    paint();
  }
})();
