(function () {
  var btn = document.getElementById('theme-btn');
  if (!btn || !window.Audio) return;
  var KEY = 'fp-theme';
  var audio = null;
  var text = btn.querySelector('.theme-text');
  var timer = null;

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function write(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  function label(on, needTap) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Pause theme tune' : (needTap ? 'Tap to resume theme tune' : 'Play theme tune'));
    btn.classList.toggle('needs-tap', !!needTap);
    if (text) text.textContent = needTap ? 'Tap to resume' : 'Theme';
  }
  function save(on) {
    write({ on: on, t: audio ? audio.currentTime : 0 });
  }
  function make(start) {
    if (audio) return audio;
    audio = new Audio();
    audio.src = btn.getAttribute('data-src');
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.6;
    if (start > 0) {
      audio.addEventListener('loadedmetadata', function () {
        if (audio.duration && start < audio.duration) audio.currentTime = start;
      }, { once: true });
    }
    return audio;
  }
  function startSaving() {
    if (timer) return;
    timer = setInterval(function () { if (audio && !audio.paused) save(true); }, 1000);
  }
  function play(fromTap) {
    var p = audio.play();
    if (p && p.then) {
      p.then(function () { label(true, false); startSaving(); save(true); })
       .catch(function () { label(false, !fromTap); });
    } else { label(true, false); startSaving(); }
  }
  function pause() {
    if (audio) { audio.pause(); save(false); }
    label(false, false);
  }

  btn.hidden = false;
  var s = read();

  btn.addEventListener('click', function () {
    var st = read();
    make(audio ? 0 : (st.t || 0));
    if (audio.paused) play(true); else pause();
  });

  window.addEventListener('pagehide', function () {
    if (audio && !audio.paused) save(true);
  });

  if (s.on) {
    make(s.t || 0);
    play(false);
  }
})();
