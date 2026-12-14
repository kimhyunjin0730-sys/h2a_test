/* 장비 아이콘 — 캐릭터 그림에 맞춘 SVG(짙은 갈색 윤곽선 · 두 톤 채색 · 부드러운 하이라이트)
   - item_blouse만 완성 그림(PNG)이 있고, 나머지는 이 SVG를 쓴다.
   - assets/item/v2/item_<blazer|slacks|loafer|coat|silk|skirt|boots>.png 이 생기면 그 PNG로 바뀐다
     (game/assets/js/overrides.js 목록 · recapture.py가 갱신).
   - characters.html(캐릭터 시트)도 이 파일을 함께 쓴다. */
window.GAME_ITEMS = (function () {
  'use strict';
  var O = '#3A2116';
  var HL = 'rgba(255,255,255,.45)';

  function fill(d, c) { return '<path d="' + d + '" fill="' + c + '"/>'; }
  function line(d, w, c, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + (c || O) + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  }
  function dot(cx, cy, r, c, sw) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + c + '" stroke="' + O + '" stroke-width="' + (sw || 1.3) + '"/>';
  }
  function hl(d, w) { return line(d, w || 2.4, HL); }
  function both(d, c, w) { return fill(d, c) + line(d, w); }

  /* ── 모양 ─────────────────────────────────────────── */
  var shapes = {
    /* 싱글 재킷(네이비 · 블랙) */
    jacket: function (p) {
      var sleeveL = 'M21 11 L13 14.5 C10.5 15.6 9.6 17.6 9.4 20 L8 47 C7.9 48.6 9 49.6 10.5 49.6 L15.2 49.6 L17 25 Z';
      var sleeveR = 'M43 11 L51 14.5 C53.5 15.6 54.4 17.6 54.6 20 L56 47 C56.1 48.6 55 49.6 53.5 49.6 L48.8 49.6 L47 25 Z';
      var torso = 'M21 11 L43 11 L47 25 L47.6 54 C47.6 55.6 46.6 56.6 45 56.8 C36.6 58 27.4 58 19 56.8 C17.4 56.6 16.4 55.6 16.4 54 L17 25 Z';
      var vee = 'M26 11 L38 11 L32 30 Z';
      var lapL = 'M26 11 L21.5 13.5 L25.5 20.5 L22.8 22.6 L32 37 L32 30 Z';
      var lapR = 'M38 11 L42.5 13.5 L38.5 20.5 L41.2 22.6 L32 37 L32 30 Z';
      return fill(sleeveL, p.base) + fill(sleeveR, p.base) + fill(torso, p.base) +
        fill('M41.5 12 L43 11 L47 25 L47.6 54 C47.6 55.6 46.6 56.6 45 56.8 L42.6 57.1 Z', p.shade) +
        fill('M51 14.5 C53.5 15.6 54.4 17.6 54.6 20 L56 47 C56.1 48.6 55 49.6 53.5 49.6 L51.6 49.6 L50.6 20.5 Z', p.shade) +
        line(sleeveL) + line(sleeveR) + line(torso) +
        both(vee, p.inner) + both(lapL, p.lapel || p.base, 2) + both(lapR, p.lapel || p.base, 2) +
        line('M32 37 L32.4 57.6', 1.8) +
        line('M20.2 46 L27.4 46', 1.6) + line('M36.6 46 L43.8 46', 1.6) +
        dot(34.4, 42.4, 1.9, p.btn) + dot(34.4, 50.2, 1.9, p.btn) +
        dot(12, 44.6, 1.1, p.btn, 1) + dot(52, 44.6, 1.1, p.btn, 1) +
        hl('M13.6 18.6 C15 16.8 17.2 15.8 19.4 15.3') + hl('M20.3 29 L19.9 41', 2);
    },
    /* 와이드 슬랙스(아이보리 · 블랙) */
    slacks: function (p) {
      var band = 'M17 8.5 L47 8.5 L47.4 15 L16.6 15 Z';
      var legs = 'M16.6 15 L47.4 15 L52.5 55 C52.6 56.2 51.8 57 50.6 57 L36.4 57 C35.3 57 34.6 56.3 34.5 55.2 L32 26 L29.5 55.2 C29.4 56.3 28.7 57 27.6 57 L13.4 57 C12.2 57 11.4 56.2 11.5 55 Z';
      return fill(legs, p.base) +
        fill('M32 26 L34.5 55.2 C34.6 56.3 35.3 57 36.4 57 L39.6 57 L35.4 21.5 Z', p.shade) +
        fill('M44.6 15 L47.4 15 L52.5 55 C52.6 56.2 51.8 57 50.6 57 L48.4 57 Z', p.shade) +
        line(legs) + both(band, p.band) +
        line('M23.6 19.5 L21.2 53.6', 1.4, p.crease) + line('M40.4 19.5 L42.8 53.6', 1.4, p.crease) +
        line('M32 15 L32 24.5', 1.6) + line('M24.2 15 L24.8 19', 1.4) + line('M39.8 15 L39.2 19', 1.4) +
        dot(32, 11.8, 1.5, p.btn) + hl('M17.2 21 L15.2 47', 2.2);
    },
    /* 로퍼(옆모습) */
    loafer: function (p) {
      var upper = 'M9 43 C9 36 12.5 31.5 19 30.8 L33 29.8 C38.5 29.6 42.6 31.4 47 35 L53.5 39.6 C56.6 41.8 57.4 44 57 46.5 L9.2 46.5 Z';
      var sole = 'M8.6 46.5 L57.2 46.5 C57.4 48.6 56.4 50.4 54 50.4 L11.6 50.4 C9.6 50.4 8.4 48.8 8.6 46.5 Z';
      var heel = 'M9 49 L19 49 L19 52.6 L10.4 52.6 C9.6 52.6 9 52 9 51.2 Z';
      return both(heel, p.sole, 2) + fill(upper, p.base) +
        fill('M9 43 C9 39.6 10 36.8 12 34.8 L15.4 46.5 L9.2 46.5 Z', p.shade) +
        line(upper) + both('M13.2 32.6 C18.4 30.2 26.6 29.6 33.6 30.6 C29 33.2 20 34.4 13.2 32.6 Z', p.lining, 1.8) +
        both(sole, p.sole, 2) +
        line('M33.6 31 C37.2 33.4 40.6 35.8 44.6 37.9', 1.3, 'rgba(255,255,255,.28)') +
        line('M30.6 36 L41 38.8', 2.6, p.bit) + dot(30.6, 36, 1.6, p.bit, 1.1) + dot(41, 38.8, 1.6, p.bit, 1.1) +
        hl('M16.4 35.6 C20.4 34.2 25 33.8 28.8 34.2', 2) + hl('M47.4 37.8 C50.2 39.2 52.4 40.8 54 42.4', 2);
    },
    /* 롱 코트(카멜) */
    coat: function (p) {
      var sleeveL = 'M21 9.5 L13 13 C10.5 14.1 9.6 16.1 9.4 18.5 L7.8 47.5 C7.7 49.1 8.8 50.1 10.3 50.1 L15.2 50.1 L16.6 24 Z';
      var sleeveR = 'M43 9.5 L51 13 C53.5 14.1 54.4 16.1 54.6 18.5 L56.2 47.5 C56.3 49.1 55.2 50.1 53.7 50.1 L48.8 50.1 L47.4 24 Z';
      var torso = 'M21 9.5 L43 9.5 L47.4 24 L48.8 57.6 C48.8 59.2 47.8 60.2 46.2 60.4 C36.8 61.6 27.2 61.6 17.8 60.4 C16.2 60.2 15.2 59.2 15.2 57.6 L16.6 24 Z';
      var lapL = 'M26 9.5 L19.6 12.6 L24.4 21.2 L20.6 24.2 L31 41 L32 31.5 Z';
      var lapR = 'M38 9.5 L44.4 12.6 L39.6 21.2 L43.4 24.2 L33 41 L32 31.5 Z';
      return fill(sleeveL, p.base) + fill(sleeveR, p.base) + fill(torso, p.base) +
        fill('M42 10 L43 9.5 L47.4 24 L48.8 57.6 C48.8 59.2 47.8 60.2 46.2 60.4 L43.6 60.7 Z', p.shade) +
        fill('M51 13 C53.5 14.1 54.4 16.1 54.6 18.5 L56.2 47.5 C56.3 49.1 55.2 50.1 53.7 50.1 L51.8 50.1 L50.6 19 Z', p.shade) +
        line(sleeveL) + line(sleeveR) + line(torso) +
        both('M26 9.5 L38 9.5 L32 31.5 Z', p.inner) + both(lapL, p.base, 2) + both(lapR, p.base, 2) +
        line('M32 41 L33.2 61.2', 1.8) +
        line('M18.8 49.4 L25.4 49', 1.6) + line('M38.8 49 L45.4 49.4', 1.6) +
        line('M9.2 42.6 L15.6 42.8', 1.4) + line('M54.8 42.6 L48.4 42.8', 1.4) +
        dot(27.8, 44.6, 1.8, p.btn) + dot(37, 44.6, 1.8, p.btn) + dot(27.8, 52.4, 1.8, p.btn) + dot(37, 52.4, 1.8, p.btn) +
        hl('M13.2 17.2 C14.6 15.4 16.8 14.4 19 13.9') + hl('M19.6 28 L18.8 44', 2);
    },
    /* 블라우스 몸판(소매 + 몸통) — silk · blouse · shirt 공통 */
    _top: function (p, cuffs) {
      var sleeveL = 'M22 12 L14.2 15 C11 16.4 9.8 19 9.8 22.5 L10 41.6 C10 43.4 11.2 44.6 13 44.6 L17.6 44.4 L18.6 24 Z';
      var sleeveR = 'M42 12 L49.8 15 C53 16.4 54.2 19 54.2 22.5 L54 41.6 C54 43.4 52.8 44.6 51 44.6 L46.4 44.4 L45.4 24 Z';
      var torso = 'M22 12 L42 12 L45.4 24 L46.4 52 C46.4 53.6 45.4 54.6 43.8 54.8 C36 56 28 56 20.2 54.8 C18.6 54.6 17.6 53.6 17.6 52 L18.6 24 Z';
      var s = fill(sleeveL, p.base) + fill(sleeveR, p.base) + fill(torso, p.base) +
        fill('M40.6 12.6 L42 12 L45.4 24 L46.4 52 C46.4 53.6 45.4 54.6 43.8 54.8 L41.6 55.1 Z', p.shade) +
        fill('M49.8 15 C53 16.4 54.2 19 54.2 22.5 L54 41.6 C54 43.4 52.8 44.6 51 44.6 L50.2 44.6 L49.6 21 Z', p.shade) +
        line(sleeveL) + line(sleeveR) + line(torso);
      if (cuffs) {
        s += both('M9.9 39.6 L17.7 39.4 L17.5 46.2 C15 46.6 12.4 46.6 10 46.2 Z', cuffs, 1.8) +
          both('M54.1 39.6 L46.3 39.4 L46.5 46.2 C49 46.6 51.6 46.6 54 46.2 Z', cuffs, 1.8);
      }
      return s;
    },
    silk: function (p) {
      return shapes._top(p, p.base) +
        line('M26 12.2 C29 14.6 35 14.6 38 12.2', 1.6) +
        line('M32 31 L32 54.6', 1.4) + dot(32, 38, 1.1, p.btn, 1) + dot(32, 45, 1.1, p.btn, 1) +
        both('M31.2 19.2 L26.4 31 L29.6 30 L31.6 32.4 L32.4 19.6 Z', p.bow, 1.6) +
        both('M32.8 19.2 L37.6 31 L34.4 30 L32.4 32.4 L31.6 19.6 Z', p.bow, 1.6) +
        both('M32 18.4 C27 13.6 21.4 15 22.5 19.1 C23.5 22.6 28.6 21.2 32 18.4 Z', p.bow, 1.8) +
        both('M32 18.4 C37 13.6 42.6 15 41.5 19.1 C40.5 22.6 35.4 21.2 32 18.4 Z', p.bow, 1.8) +
        dot(32, 18.6, 2.4, p.bow, 1.6) +
        hl('M21.6 28 C22.6 36 22.2 44 21.2 50', 2) + hl('M13.4 21 C13 27 13.2 33 13.8 38', 2) +
        line('M38.6 32 C39.6 37 39.9 42 39.5 47', 1.8, 'rgba(255,255,255,.3)');
    },
    blouse: function (p) {
      return shapes._top(p, p.base) +
        line('M10.2 43.6 C11.4 45.2 13 44.4 14 46 C15 47.4 16.6 46.4 17.6 47.4', 1.6) +
        line('M53.8 43.6 C52.6 45.2 51 44.4 50 46 C49 47.4 47.4 46.4 46.4 47.4', 1.6) +
        both('M26.4 11.8 C24.2 14.8 27.8 16 26.2 19 C24.6 22 28.4 23 27.2 26.2 C26.2 29.2 29.8 29.6 32 31.6 C34.2 29.6 37.8 29.2 36.8 26.2 C35.6 23 39.4 22 37.8 19 C36.2 16 39.8 14.8 37.6 11.8 Z', p.base, 2) +
        line('M28.6 16.6 C30.2 17.6 33.8 17.6 35.4 16.6', 1.3) + line('M28.4 22.6 C30.2 23.8 33.8 23.8 35.6 22.6', 1.3) +
        line('M32 31.6 L32 54.6', 1.4) + dot(32, 39, 1.2, p.btn, 1) + dot(32, 46, 1.2, p.btn, 1) +
        hl('M21.6 28 C22.6 36 22.2 44 21.2 50', 2) + hl('M13.4 21 C13 27 13.2 33 13.8 38', 2);
    },
    shirt: function (p) {
      return shapes._top(p, p.base) +
        both('M26 11.6 L22.4 13.2 L25.6 21.2 L32 15.6 Z', p.base, 1.8) +
        both('M38 11.6 L41.6 13.2 L38.4 21.2 L32 15.6 Z', p.base, 1.8) +
        line('M32 15.6 L32 54.8', 1.5) +
        dot(32, 24, 1.1, p.btn, 1) + dot(32, 31.5, 1.1, p.btn, 1) + dot(32, 39, 1.1, p.btn, 1) + dot(32, 46.5, 1.1, p.btn, 1) +
        line('M36.6 27 L42 27 L42 32.4 C40.2 33.2 38.4 33.2 36.6 32.4 Z', 1.4) +
        hl('M21.6 26 C22.4 34 22.2 42 21.4 50', 2) + hl('M13.4 21 C13 27 13.2 33 13.8 38', 2);
    },
    /* 플리츠 스커트 */
    skirt: function (p) {
      var band = 'M19.5 9 L44.5 9 L45 15 L19 15 Z';
      var body = 'M19 15 L45 15 L53.5 55 C53.8 56.6 52.8 57.8 51.2 57.8 L12.8 57.8 C11.2 57.8 10.2 56.6 10.5 55 Z';
      var pleat = function (x1, x2) { return line('M' + x1 + ' 15.6 L' + x2 + ' 57.2', 1.4, 'rgba(58,33,22,.55)'); };
      return fill(body, p.base) +
        fill('M27.6 15 L32 15 L32 57.8 L24.9 57.8 Z', p.shade) +
        fill('M36.4 15 L40.7 15 L46.2 57.8 L39.1 57.8 Z', p.shade) +
        fill('M45 15 L53.5 55 C53.8 56.6 52.8 57.8 51.2 57.8 L49.6 57.8 Z', p.shade) +
        pleat(23.3, 17.8) + pleat(27.6, 24.9) + pleat(32, 32) + pleat(36.4, 39.1) + pleat(40.7, 46.2) +
        line(body) + both(band, p.band) +
        hl('M20.6 19 L15.6 51', 2.2);
    },
    /* 앵클부츠(옆모습) */
    boots: function (p) {
      var shaft = 'M17 10 L33 10 C34.2 10 35 10.8 35 12 L35.6 33 C40.5 35 46 37 51 39.6 C55 41.6 57 44 56.8 47.2 L56.8 48 L12.6 48 L13.6 36 L15 12 C15.1 10.8 15.9 10 17 10 Z';
      var sole = 'M12.4 48 L56.8 48 C57 50.2 55.8 51.6 53.6 51.6 L14.6 51.6 C13.2 51.6 12.4 50.6 12.4 49.4 Z';
      var heel = 'M13.4 50 L22.4 50 L21.8 55.6 L14.4 55.6 C13.6 55.6 13.2 55 13.2 54.2 Z';
      return both(heel, p.sole, 2) + fill(shaft, p.base) +
        fill('M15 12 C15.1 10.8 15.9 10 17 10 L20 10 L19.2 48 L12.6 48 L13.6 36 Z', p.shade) +
        line(shaft) + both(sole, p.sole, 2) +
        line('M15.2 13 C21 14.6 29 14.6 34.9 13', 1.5) +
        line('M20.4 16 L20 42', 1.4, 'rgba(58,33,22,.6)') +
        line('M14 45.2 L55.6 45.2', 1.2, 'rgba(255,255,255,.4)', ' stroke-dasharray="1.6 2.2"') +
        hl('M28.2 16 L28.8 31', 2.2) + hl('M46.6 40 C50.2 41.6 52.8 43.4 54.4 45', 2);
    },
    /* 펌프스(옆모습) */
    pumps: function (p) {
      var upper = 'M12.2 40.2 C14.8 37.6 18.2 36.8 22.2 37 C30.2 37.4 38.2 39.6 45.6 43 L52.6 46.4 C55.4 47.8 56.6 49.4 56.2 51.2 L24.4 51.2 C19.8 51.2 16.8 48.8 15 45.8 Z';
      var heel = 'M11.6 41.6 L15.4 42.2 L15.8 56.2 C15.8 56.8 15.4 57.2 14.8 57.2 L12.8 57.2 C12.2 57.2 11.8 56.8 11.8 56.2 Z';
      var sole = 'M23.6 51.2 L56.2 51.2 C56 52.6 55 53.4 53.4 53.4 L25.4 53.4 C24.2 53.4 23.4 52.6 23.6 51.2 Z';
      return both(heel, p.sole, 2) + fill(upper, p.base) +
        fill('M12.2 40.2 C13.4 39 14.8 38.2 16.4 37.8 L19 47.6 C17.4 47.2 16 46.6 15 45.8 Z', p.shade) +
        line(upper) + both('M14.4 39.4 C20.4 38.2 30.4 38.6 38 40.8 C30.4 43.2 20.4 43 14.4 39.4 Z', p.lining, 1.6) +
        both(sole, p.sole, 1.8) +
        hl('M44 44.6 C47.6 45.8 50.6 47.2 53 48.6', 2) + hl('M21 44.6 C25 45.4 29 45.6 32.4 45.4', 1.8);
    }
  };

  /* ── 아이템별 색 ─────────────────────────────────── */
  var defs = {
    blouse: { shape: 'blouse', base: '#D8412A', shade: '#AF2D1C', btn: '#F3E3CC' },
    shirt: { shape: 'shirt', base: '#FBF7EF', shade: '#E2D8C8', btn: '#D9CFBF' },
    silk: { shape: 'silk', base: '#F5ECDB', shade: '#E1D1B5', bow: '#F2E6CF', btn: '#E9DCC4' },
    blazer: { shape: 'jacket', base: '#2E3A5F', shade: '#1F2844', inner: '#F3E9D8', btn: '#D9A84A' },
    jacket: { shape: 'jacket', base: '#2E2A29', shade: '#1A1716', inner: '#FBF7EF', btn: '#77706C' },
    coat: { shape: 'coat', base: '#C9934F', shade: '#A6723A', inner: '#F3E9D8', btn: '#6B4128' },
    slacks: { shape: 'slacks', base: '#F2E7D0', shade: '#DCC9A6', band: '#E9DBBE', btn: '#B98A57', crease: 'rgba(58,33,22,.38)' },
    blackSlacks: { shape: 'slacks', base: '#302C2C', shade: '#1D1A1A', band: '#262222', btn: '#77706C', crease: 'rgba(255,255,255,.22)' },
    skirt: { shape: 'skirt', base: '#734634', shade: '#55311F', band: '#5E3828' },
    loafer: { shape: 'loafer', base: '#2C2522', shade: '#171210', sole: '#1B1513', lining: '#8B5A3C', bit: '#D9A84A', tf: 'translate(-4.6 -13.6) scale(1.12)' },
    pumps: { shape: 'pumps', base: '#2C2522', shade: '#171210', sole: '#1B1513', lining: '#8B5A3C', tf: 'translate(-6 -21) scale(1.14)' },
    boots: { shape: 'boots', base: '#7D4B30', shade: '#5C3420', sole: '#3A2116' }
  };

  function icon(id) {
    var d = defs[id];
    if (!d) return '';
    var inner = shapes[d.shape](d);
    if (d.tf) inner = '<g transform="' + d.tf + '">' + inner + '</g>';
    return '<svg class="item-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  return { icon: icon, ids: Object.keys(defs) };
})();
