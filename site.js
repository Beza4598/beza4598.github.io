// Shared by every page: the dark mode button, the email links and the
// status line with the New York clock (shown in dark mode only).
(function () {
  var root = document.documentElement;

  var status = document.createElement('div');
  status.className = 'status';
  status.setAttribute('aria-hidden', 'true');
  status.innerHTML = '<div class="status-inner"><span>Beza Amsalu</span><span>New York <time></time></span></div>';
  document.body.insertBefore(status, document.body.firstChild);
  var clock = status.querySelector('time');
  var fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit',
    hourCycle: 'h23', timeZoneName: 'short'
  });
  function tick() {
    var now = new Date();
    var parts = {};
    fmt.formatToParts(now).forEach(function (p) { parts[p.type] = p.value; });
    clock.textContent = parts.hour + ':' + parts.minute + ' ' + parts.timeZoneName;
    setTimeout(tick, 60000 - (now.getTime() % 60000) + 50); // next minute
  }
  tick();

  function save(theme) {
    try { localStorage.setItem('theme', theme); } catch (e) {}
  }
  function saved() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }
  function label(btn) {
    var dark = root.dataset.theme === 'dark';
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.title = dark ? 'Light mode' : 'Dark mode';
  }

  var btn = document.querySelector('.theme-toggle');
  if (btn) {
    label(btn);
    btn.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      save(root.dataset.theme);
      label(btn);
    });
    // follow the phone or computer setting until someone picks a mode here
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var follow = function (e) {
      if (!saved()) { root.dataset.theme = e.matches ? 'dark' : 'light'; label(btn); }
    };
    if (mq.addEventListener) mq.addEventListener('change', follow);
  }

  // Email links open the mail app. Not every computer has one set up,
  // so the address is also copied and shown.
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var timer;
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var email = a.getAttribute('href').slice(7);
      var show = function (text) {
        toast.textContent = text;
        toast.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(function () { toast.classList.remove('show'); }, 3000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () { show('Email copied: ' + email); },
          function () { show('Email me at ' + email); }
        );
      } else {
        show('Email me at ' + email);
      }
    });
  });
})();
