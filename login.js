(function () {
  var API = 'https://script.google.com/macros/s/AKfycbyLqOSCw17zoLGcFvSNS8nvv8T3VWBvpmSRhw2XjFI9u9F3_0U8hwqTae1Vdoq6UF_O/exec';
  var pass = '', unlock;
  var ready = new Promise(function (done) { unlock = done; });

  function send(p, fn, args) {
    return fetch(API, { method: 'POST', body: JSON.stringify({ pass: p, fn: fn, args: args }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error); return j.value; });
  }
  function runner(ok, bad) {
    return new Proxy({}, { get: function (t, fn) {
      if (fn === 'withSuccessHandler') return function (f) { return runner(f, bad); };
      if (fn === 'withFailureHandler') return function (f) { return runner(ok, f); };
      return function () {
        var args = [].slice.call(arguments);
        ready.then(function () { return send(pass, fn, args); })
          .then(function (v) { if (ok) ok(v); })
          .catch(function (e) { if (bad) bad(e); });
      };
    } });
  }
  window.google = { script: { get run() { return runner(); } } };

  /* palm fronds drawn in code */
  function frond(x, y, angle, size, color) {
    var p = '';
    for (var i = 1; i < 15; i++) {
      var px = i * 20, py = i * i * 0.45, len = 130 - i * 6;
      p += '<path d="M' + px + ' ' + py + 'q' + len * 0.3 + ' ' + -len * 0.45 + ' ' + len * 0.8 + ' ' + -len * 0.6 +
           'q' + -len * 0.3 + ' ' + len * 0.45 + ' ' + -len * 0.8 + ' ' + len * 0.6 +
           'q' + len * 0.45 + ' ' + len * 0.3 + ' ' + len * 0.6 + ' ' + len * 0.8 +
           'q' + -len * 0.5 + ' ' + -len * 0.25 + ' ' + -len * 0.6 + ' ' + -len * 0.8 + 'z"/>';
    }
    return '<g fill="' + color + '" transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + size + ')">' + p +
           '<path d="M0 0Q150 25 290 95" fill="none" stroke="' + color + '" stroke-width="6"/></g>';
  }
  var leaves = '<svg aria-hidden="true" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice">' +
    frond(-40, 40, 5, 1.7, '#1f6b3a') + frond(-60, 420, -28, 1.9, '#2c7d40') + frond(-30, 800, -55, 2, '#175b31') +
    frond(1480, 20, 150, 1.7, '#1f6b3a') + frond(1500, 460, 200, 1.8, '#2c7d40') + frond(1470, 820, 232, 2, '#175b31') + '</svg>';

  var css = document.createElement('style');
  css.textContent =
    '#gate{position:fixed;inset:0;z-index:100;overflow:auto;display:flex;padding:20px;background:radial-gradient(circle at 50% 35%,#2f7a4a,#0d3b23 55%,#06200f)}' +
    '#gate svg{position:fixed;inset:0;width:100%;height:100%;opacity:.75;pointer-events:none}' +
    '#gate .card2{position:relative;margin:auto;width:100%;max-width:390px;background:#fbfdfb;border:1px solid #c9a14a;border-top:7px solid #d4a017;border-radius:18px;padding:28px 28px 20px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.45)}' +
    '#gate .logo{width:170px;max-width:80%}' +
    '#gate h2{font-family:"Playfair Display",Georgia,serif;font-size:31px;color:#8f1d24;margin:10px 0 2px}' +
    '#gate p{margin:0;font-size:14px}' +
    '#gate .tag{display:inline-block;margin:10px 0 14px;padding:4px 12px;border-radius:99px;background:#e3f0e8;color:#14532d;font-size:12px}' +
    '#gate .field{position:relative;margin:18px 0 8px}' +
    '#gate .field input{width:100%;padding:12px 64px 12px 14px;font-size:15px}' +
    '#gate .link{border:0;background:none;color:#14532d;cursor:pointer;font-size:13px;padding:4px}' +
    '#gate .show{position:absolute;right:8px;top:50%;transform:translateY(-50%)}' +
    '#gate .go{width:100%;margin-top:10px;padding:13px;border:0;border-radius:9px;color:#fff;font-weight:700;font-size:16px;cursor:pointer;background:linear-gradient(90deg,#0f4525 45%,#a67c1e)}' +
    '#gate .note{min-height:20px;margin-top:8px;color:#b91c1c;font-size:13px}' +
    '#gate .foot{border-top:1px solid #dde5df;padding-top:12px;margin-top:6px;color:#5b6b60;font-size:12px}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.id = 'gate';
  box.innerHTML = leaves +
    '<div class="card2">' +
    '<img class="logo" src="logo.png" alt="The Palm Academy logo">' +
    '<h2>The Palm Academy</h2><p>Results Admin Portal</p>' +
    '<span class="tag">&#10003; Authorised staff only</span>' +
    '<p><b>Welcome, Administrator</b></p><p>Manage student results</p>' +
    '<input type="text" autocomplete="username" value="Admin" readonly tabindex="-1" style="position:absolute;left:-9999px">' +
    '<div class="field"><input id="gPass" type="password" aria-label="Password" placeholder="Enter administrator password" autocomplete="current-password">' +
    '<button type="button" class="link show">Show</button></div>' +
    '<button type="button" class="link forgot">Forgot password?</button>' +
    '<button type="button" class="go">Sign in to dashboard</button>' +
    '<p class="note" role="alert"></p>' +
    '<p class="foot">&#128274; Secure connection &bull; Zanzibar, Tanzania</p></div>';
  document.body.appendChild(box);

  var input = box.querySelector('#gPass');
  var button = box.querySelector('.go');
  var show = box.querySelector('.show');
  var note = box.querySelector('.note');

  show.onclick = function () {
    var hidden = input.type === 'password';
    input.type = hidden ? 'text' : 'password';
    show.textContent = hidden ? 'Hide' : 'Show';
  };
  box.querySelector('.forgot').onclick = function () {
    note.textContent = 'Ask the system administrator to reset your password.';
  };
  function signIn() {
    if (!input.value || button.disabled) return;
    button.disabled = true;
    button.textContent = 'Checking...';
    note.textContent = '';
    send(input.value, 'getTerm', []).then(function () {
      pass = input.value;
      box.remove();
      unlock();
    }).catch(function (e) {
      button.disabled = false;
      button.textContent = 'Sign in to dashboard';
      note.textContent = e.message;
    });
  }
  button.onclick = signIn;
  input.onkeydown = function (e) { if (e.key === 'Enter') signIn(); };
  input.focus();
})();
