
window.FIT_UI = (function () {
  'use strict';

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var P = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
    hanger: '<path d="M12 7.2a2.1 2.1 0 1 1 2.1-2.1c0 1.2-1 1.7-2.1 2.5V9.4"/><path d="M12 9.4 3.4 15.4a1.6 1.6 0 0 0 .9 2.9h15.4a1.6 1.6 0 0 0 .9-2.9z"/>',
    chat: '<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.3-4.4A7.5 7.5 0 1 1 20 11.5z"/><path d="M8.6 10.4h6.8M8.6 13.6h4.4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    book: '<path d="M3 5.6c2.6-1.4 5.6-1.4 9 .6 3.4-2 6.4-2 9-.6v13c-2.6-1.4-5.6-1.4-9 .6-3.4-2-6.4-2-9-.6z"/><path d="M12 6.2v13"/>',
    doc: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 19.5h2M19.5 14v2"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.3 10.8l7.4-4M8.3 13.2l7.4 4"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    spark: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M18.5 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    camera: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.6-.8-1.5-1.2-2.6-1.2-1.6 0-2.6.8-2.6 2s1 1.7 2.7 2c1.7.3 2.7.9 2.7 2.1s-1.1 2-2.7 2c-1.2 0-2.2-.5-2.8-1.3M12 6.5V8M12 16v1.5"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    inbox: '<path d="M3.5 13.5l2.6-8A1.5 1.5 0 0 1 7.5 4.5h9a1.5 1.5 0 0 1 1.4 1l2.6 8V19a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 19z"/><path d="M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z"/>',
    faceGood: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 13.8a4.5 4.5 0 0 0 7 0M9 9.6h.01M15 9.6h.01"/>',
    faceSoso: '<circle cx="12" cy="12" r="8.5"/><path d="M8.7 14.6h6.6M9 9.6h.01M15 9.6h.01"/>',
    faceHard: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 15.8a4.5 4.5 0 0 1 7 0M9 9.6h.01M15 9.6h.01"/>',
    list: '<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    print: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M7 14h10v6.5H7z"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.4L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.3 4.4l1.7-1.9M20 20v-4.5h-4.5"/>'
  };
  function icon(name, cls) {
    var body = P[name] || P.spark;
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  function lum(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var rgb = [0, 2, 4].map(function (i) {
      var c = parseInt(h.substr(i, 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function contrast(a, b) {
    var la = lum(a), lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  function textOn(hex) {
    return contrast(hex, '#FFFFFF') >= contrast(hex, '#1E2023') ? '#FFFFFF' : '#1E2023';
  }
  function isLight(hex) { return lum(hex) > 0.78; }

  function swatch(hex, opts) {
    opts = opts || {};
    var w = opts.w || '100%';
    var h = opts.h || '72px';
    var zz = opts.zz ? '--zz:' + opts.zz + ';' : '';
    var cls = 'swatch' + (isLight(hex) ? ' swatch-light' : '') + (opts.cls ? ' ' + opts.cls : '');
    var label = opts.label ? ' role="img" aria-label="' + esc(opts.label) + '"' : ' aria-hidden="true"';
    return '<span class="swatch-wrap" style="display:block;width:' + w + '"><span class="' + cls + '" style="display:block;--c:' + hex + ';height:' + h + ';' + zz + '"' + label + '></span></span>';
  }

  function ruler(rows, opts) {
    opts = opts || {};
    var out = '<div class="ruler">';
    rows.forEach(function (r) {
      var v = Math.max(0, Math.min(100, r.value));
      var ticks = '';
      for (var t = 0; t <= 100; t += 5) {
        var major = t % 10 === 0;
        ticks += '<line class="tick' + (major ? ' tick-major' : '') + '" x1="' + t + '%" x2="' + t + '%" y1="16" y2="' + (major ? 23 : 20) + '"/>';
      }
      var labels = [0, 50, 100].map(function (t) {
        var anchor = t === 0 ? 'start' : t === 100 ? 'end' : 'middle';
        return '<text class="tick-label" x="' + t + '%" y="33" text-anchor="' + anchor + '">' + t + '</text>';
      }).join('');
      var tipTitle = r.name + (r.note ? ' · ' + r.note : '');
      out += '<div class="ruler-row">' +
        '<div class="ruler-name">' + esc(r.name) + (r.note ? '<small>' + esc(r.note) + '</small>' : '') + '</div>' +
        '<div class="ruler-val num">' + v + '</div>' +
        '<svg class="ruler-svg" role="img" tabindex="0" aria-label="' + esc(tipTitle + ' ' + v + ' / 100') + '" data-tip-value="' + v + '" data-tip-title="' + esc(tipTitle) + '" data-tip-sub="' + esc(opts.sub || '100 기준') + '">' +
          '<rect class="track" x="0" y="2" width="100%" height="10" rx="4"/>' +
          '<rect class="bar" x="0" y="2" width="' + v + '%" height="10" rx="4"/>' +
          '<rect class="bar" x="0" y="2" width="6" height="10"/>' +
          ticks + labels +
        '</svg>' +
      '</div>';
    });
    return out + '</div>';
  }

  function hbars(rows, opts) {
    opts = opts || {};
    var max = opts.max || Math.max.apply(null, rows.map(function (r) { return r.value; }));
    var fmt = opts.format || function (n) { return n.toLocaleString('ko-KR'); };
    var out = '<div class="hbars">';
    rows.forEach(function (r) {
      var pct = max ? Math.max(0.5, r.value / max * 100) : 0;
      var label = fmt(r.value);
      out += '<div class="hbar-row" tabindex="0" data-tip-title="' + esc(r.name) + '" data-tip-value="' + esc(label) + '" data-tip-sub="' + esc(r.sub || '') + '">' +
        '<div class="hbar-name">' + esc(r.name) + '</div>' +
        '<div class="hbar-track"><span class="hbar-fill" style="width:calc((100% - 92px) * ' + (pct / 100).toFixed(4) + ')"></span><span class="hbar-val num">' + esc(label) + '</span></div>' +
      '</div>';
    });
    return out + '</div>';
  }

  function line(points, opts) {
    opts = opts || {};
    var W = 640, H = 220, L = 40, R = 16, T = 16, B = 30;
    var vals = points.map(function (p) { return p.v; });
    var maxV = Math.max.apply(null, vals);
    var step = opts.step || niceStep(maxV / 4);
    var top = Math.ceil(maxV / step) * step;
    var x = function (i) { return L + (W - L - R) * (points.length === 1 ? 0.5 : i / (points.length - 1)); };
    var y = function (v) { return T + (H - T - B) * (1 - v / top); };
    var grid = '';
    for (var g = 0; g <= top; g += step) {
      grid += '<line class="lc-grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(g) + '" y2="' + y(g) + '"/>' +
        '<text class="lc-tick" x="' + (L - 8) + '" y="' + (y(g) + 4) + '" text-anchor="end">' + g.toLocaleString('ko-KR') + '</text>';
    }
    var xl = '';
    points.forEach(function (p, i) {
      if (i % (opts.every || 2) === 0 || i === points.length - 1) {
        xl += '<text class="lc-tick" x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(p.d) + '</text>';
      }
    });
    var d = points.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1); }).join(' ');
    var area = d + ' L' + x(points.length - 1).toFixed(1) + ' ' + y(0) + ' L' + x(0).toFixed(1) + ' ' + y(0) + ' Z';
    var last = points[points.length - 1];
    var data = esc(JSON.stringify(points.map(function (p, i) { return { d: p.d, v: p.v, x: x(i), y: y(p.v) }; })));
    return '<div class="lc" data-points="' + data + '" data-unit="' + esc(opts.unit || '') + '" data-label="' + esc(opts.label || '') + '">' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.aria || '') + '">' +
        grid + xl +
        '<path class="lc-area" d="' + area + '"/>' +
        '<path class="lc-line" d="' + d + '"/>' +
        '<circle class="lc-dot" cx="' + x(points.length - 1) + '" cy="' + y(last.v) + '" r="4.5"/>' +
        '<text class="lc-end" x="' + (x(points.length - 1) - 8) + '" y="' + (y(last.v) - 12) + '" text-anchor="end">' + last.v.toLocaleString('ko-KR') + '</text>' +
        '<line class="lc-cross" x1="0" x2="0" y1="' + T + '" y2="' + (H - B) + '" visibility="hidden"/>' +
        '<circle class="lc-hover" r="4.5" cx="0" cy="0" visibility="hidden"/>' +
        '<rect class="lc-hit" x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (H - T - B) + '" fill="transparent"/>' +
      '</svg></div>';
  }
  function niceStep(raw) {
    var p = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1))));
    var n = raw / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  }

  var tipEl = null;
  function ensureTip() {
    if (!tipEl) {
      tipEl = document.createElement('div');
      tipEl.className = 'tip';
      tipEl.setAttribute('role', 'status');
      tipEl.hidden = true;
      document.body.appendChild(tipEl);
    }
    return tipEl;
  }
  function showTip(x, y, value, title, sub) {
    var t = ensureTip();
    t.textContent = '';
    var s = document.createElement('strong'); s.textContent = value; t.appendChild(s);
    var a = document.createElement('span'); a.textContent = title + (sub ? ' · ' + sub : ''); t.appendChild(a);
    t.hidden = false;
    var vw = window.innerWidth;
    t.style.left = Math.max(80, Math.min(vw - 80, x)) + 'px';
    t.style.top = Math.max(60, y) + 'px';
  }
  function hideTip() { if (tipEl) tipEl.hidden = true; }

  function bindTips(root) {
    root = root || document;
    if (root.__tipsBound) return;
    root.__tipsBound = true;
    root.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('[data-tip-value]');
      if (el) showTip(e.clientX, e.clientY, el.getAttribute('data-tip-value'), el.getAttribute('data-tip-title'), el.getAttribute('data-tip-sub'));
      else hideTip();
      var lc = e.target.closest && e.target.closest('.lc');
      if (lc) lineHover(lc, e);
    });
    root.addEventListener('pointerleave', hideTip, true);
    root.addEventListener('focusin', function (e) {
      var el = e.target.closest && e.target.closest('[data-tip-value]');
      if (!el) return;
      var r = el.getBoundingClientRect();
      showTip(r.left + r.width / 2, r.top, el.getAttribute('data-tip-value'), el.getAttribute('data-tip-title'), el.getAttribute('data-tip-sub'));
    });
    root.addEventListener('focusout', hideTip);

    window.addEventListener('scroll', function () {
      var a = document.activeElement;
      if (a && a.hasAttribute && a.hasAttribute('data-tip-value') && tipEl && !tipEl.hidden) {
        var r = a.getBoundingClientRect();
        showTip(r.left + r.width / 2, r.top, a.getAttribute('data-tip-value'), a.getAttribute('data-tip-title'), a.getAttribute('data-tip-sub'));
      } else hideTip();
    }, true);
  }
  function lineHover(lc, e) {
    var svg = lc.querySelector('svg');
    var pts = JSON.parse(lc.getAttribute('data-points'));
    var r = svg.getBoundingClientRect();
    var vb = svg.viewBox.baseVal;
    var sx = (e.clientX - r.left) / r.width * vb.width;
    var best = pts[0], bd = Infinity;
    pts.forEach(function (p) { var dd = Math.abs(p.x - sx); if (dd < bd) { bd = dd; best = p; } });
    var cross = svg.querySelector('.lc-cross'), dot = svg.querySelector('.lc-hover');
    var inside = e.target.closest('.lc-hit') || e.target.closest('.lc-cross') || e.target.closest('.lc-hover');
    if (!inside) { cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); return; }
    cross.setAttribute('x1', best.x); cross.setAttribute('x2', best.x); cross.setAttribute('visibility', 'visible');
    dot.setAttribute('cx', best.x); dot.setAttribute('cy', best.y); dot.setAttribute('visibility', 'visible');
    var px = r.left + best.x / vb.width * r.width;
    var py = r.top + best.y / vb.height * r.height;
    showTip(px, py, best.v.toLocaleString('ko-KR') + (lc.getAttribute('data-unit') || ''), best.d, lc.getAttribute('data-label'));
  }

  function toast(msg) {
    var zone = document.querySelector('.toast-zone');
    if (!zone) {
      zone = document.createElement('div');
      zone.className = 'toast-zone';
      zone.setAttribute('aria-live', 'polite');
      document.body.appendChild(zone);
    }
    var t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    zone.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }

  var lastFocus = null;
  function modal(opts) {
    closeModal();
    lastFocus = document.activeElement;
    var back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<div class="modal-head"><h2 id="modal-title">' + esc(opts.title || '') + '</h2>' +
      '<button class="icon-btn" type="button" data-modal-close aria-label="닫기">' + icon('close') + '</button></div>' +
      '<div class="modal-body">' + (opts.body || '') + '</div></div>';
    back.addEventListener('click', function (e) {
      if (e.target === back || e.target.closest('[data-modal-close]')) closeModal();
    });
    document.body.appendChild(back);
    var f = back.querySelector('.modal-body button, .modal-body a, .modal-body input, .modal-body textarea') || back.querySelector('[data-modal-close]');
    if (f) f.focus();
    back.__onClose = opts.onClose;
    return back;
  }
  function closeModal() {
    var back = document.querySelector('.modal-back');
    if (!back) return;
    var cb = back.__onClose;
    back.remove();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    if (cb) cb();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  function qr(seed, size) {
    var n = 25, s = size || 168, c = s / n;
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }
    function finder(x0, y0) {
      return '<rect x="' + x0 * c + '" y="' + y0 * c + '" width="' + 7 * c + '" height="' + 7 * c + '" fill="#1E2023"/>' +
        '<rect x="' + (x0 + 1) * c + '" y="' + (y0 + 1) * c + '" width="' + 5 * c + '" height="' + 5 * c + '" fill="#fff"/>' +
        '<rect x="' + (x0 + 2) * c + '" y="' + (y0 + 2) * c + '" width="' + 3 * c + '" height="' + 3 * c + '" fill="#1E2023"/>';
    }
    var cells = '';
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        var inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
        if (!inF && rnd() > 0.52) cells += '<rect x="' + x * c + '" y="' + y * c + '" width="' + c + '" height="' + c + '" fill="#1E2023"/>';
      }
    }
    return '<svg class="qr" viewBox="0 0 ' + s + ' ' + s + '" width="' + s + '" height="' + s + '" role="img" aria-label="예시 QR 무늬 (스캔되지 않음)"><rect width="' + s + '" height="' + s + '" fill="#fff"/>' +
      cells + finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + '</svg>';
  }

  var mem = {};
  var store = {
    get: function (k, fb) {
      try { var v = localStorage.getItem(k); return v == null ? fb : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : fb; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; }
    },
    remove: function (k) {
      try { localStorage.removeItem(k); } catch (e) { delete mem[k]; }
    }
  };

  function won(n) { return Math.round(n).toLocaleString('ko-KR') + '원'; }

  return {
    esc: esc, icon: icon, swatch: swatch, textOn: textOn, contrast: contrast, isLight: isLight,
    ruler: ruler, hbars: hbars, line: line, bindTips: bindTips, hideTip: hideTip,
    toast: toast, modal: modal, closeModal: closeModal, qr: qr, store: store, won: won
  };
})();
