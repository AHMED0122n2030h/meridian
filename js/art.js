/* Inline SVG art: dark glossy massing renders and hairline drawings. No images. */
(function () {
  var M = (window.Meridian = window.Meridian || {});
  var uid = 0;

  function defs(id) {
    return '<defs>' +
      '<linearGradient id="g' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2a2a"/><stop offset=".35" stop-color="#0c0c0c"/><stop offset=".8" stop-color="#050505"/><stop offset="1" stop-color="#1c1c1c"/></linearGradient>' +
      '<linearGradient id="t' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a48"/><stop offset="1" stop-color="#1a1a1a"/></linearGradient>' +
      '<radialGradient id="s' + id + '" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '</defs>';
  }
  function shadow(id, cx, cy, rx, ry) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#s' + id + ')"/>';
  }
  /* a dark box seen slightly from the front-left: front face, right face, top face */
  function box(id, x, y, w, h, d) {
    var dx = d, dy = d * 0.35;
    return '<polygon points="' + (x + w) + ',' + y + ' ' + (x + w + dx) + ',' + (y - dy) + ' ' + (x + w + dx) + ',' + (y + h - dy) + ' ' + (x + w) + ',' + (y + h) + '" fill="#070707"/>' +
      '<polygon points="' + x + ',' + y + ' ' + (x + dx) + ',' + (y - dy) + ' ' + (x + w + dx) + ',' + (y - dy) + ' ' + (x + w) + ',' + y + '" fill="url(#t' + id + ')"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#g' + id + ')"/>' +
      '<line x1="' + x + '" y1="' + (y + .5) + '" x2="' + (x + w) + '" y2="' + (y + .5) + '" stroke="#8a8a86" stroke-opacity=".55" stroke-width="1"/>';
  }

  function tower(id) {
    var s = '', i;
    s += shadow(id, 235, 266, 120, 14);
    s += box(id, 168, 40, 64, 220, 22);
    for (i = 1; i < 17; i++) s += '<line x1="168" y1="' + (40 + i * 13) + '" x2="232" y2="' + (40 + i * 13) + '" stroke="#555" stroke-opacity=".35" stroke-width=".6"/>';
    s += box(id, 178, 30, 44, 10, 14);
    s += box(id, 150, 260, 100, 8, 30);
    return s;
  }
  function villa(id) {
    var s = '';
    s += shadow(id, 210, 256, 170, 14);
    s += box(id, 70, 238, 250, 16, 40);
    s += box(id, 92, 188, 140, 50, 30);
    s += '<rect x="112" y="212" width="80" height="18" fill="#9c9a94" fill-opacity=".18"/>';
    s += box(id, 130, 142, 230, 46, 26);
    s += box(id, 126, 134, 244, 8, 30);
    return s;
  }
  function terrace(id) {
    var s = '';
    s += shadow(id, 205, 258, 175, 15);
    s += box(id, 60, 218, 250, 36, 46);
    s += box(id, 84, 180, 210, 38, 38);
    s += box(id, 108, 142, 164, 38, 30);
    s += box(id, 132, 104, 118, 38, 22);
    s += box(id, 156, 78, 70, 26, 16);
    return s;
  }
  M.renderArt = function (kind) {
    var id = ++uid;
    var body = kind === 'tower' ? tower(id) : kind === 'villa' ? villa(id) : terrace(id);
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + defs(id) + body + '</svg>';
  };

  /* gallery tiles */
  function line(x1, y1, x2, y2, o) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#101010" stroke-width="' + (o || .8) + '"/>'; }
  function rect(x, y, w, h, fill, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (fill || 'none') + '" stroke="#101010" stroke-width="' + (sw || .8) + '"/>'; }
  function txt(x, y, t) { return '<text x="' + x + '" y="' + y + '" font-family="Arial,Helvetica,sans-serif" font-size="7" letter-spacing="1.2" fill="#101010">' + t + '</text>'; }

  var TILES = [
    { id: 'elev', cat: 'drawing', title: 'Axis Tower', sub: 'Elevation', svg: function () {
      var s = '<rect width="400" height="430" fill="#efeee9"/>', i;
      s += rect(165, 40, 70, 340);
      for (i = 1; i < 34; i++) s += line(165, 40 + i * 10, 235, 40 + i * 10, .3);
      s += line(200, 40, 200, 380, .3);
      s += rect(180, 28, 40, 12) + rect(140, 380, 120, 10);
      s += line(60, 390, 340, 390, 1.2);
      for (i = 0; i <= 8; i++) { s += line(310, 40 + i * 43.75, 322, 40 + i * 43.75, .8); s += txt(326, 43 + i * 43.75, (i * 5).toString().padStart(2, '0')); }
      return s; } },
    { id: 'sect', cat: 'drawing', title: 'Cantilever Villa', sub: 'Section', svg: function () {
      var s = '<rect width="400" height="430" fill="#efeee9"/>', i;
      s += rect(60, 300, 280, 16, '#101010');
      s += rect(90, 230, 130, 70) + rect(150, 175, 230, 55, '#101010');
      for (i = 0; i < 9; i++) s += line(100 + i * 14, 230, 114 + i * 14, 300, .3);
      s += line(220, 230, 220, 175, .6);
      s += '<path d="M380 175 L380 140" stroke="#101010" stroke-width=".8"/>';
      s += line(220, 120, 380, 120, .8) + line(220, 114, 220, 126, .8) + line(380, 114, 380, 126, .8);
      s += txt(262, 112, '6.0 M');
      s += line(40, 316, 360, 316, 1.2);
      return s; } },
    { id: 'plan', cat: 'drawing', title: 'Terrace Block', sub: 'Tier plan', svg: function () {
      var s = '<rect width="400" height="430" fill="#efeee9"/>', i;
      s += rect(60, 250, 280, 110) + rect(85, 205, 230, 100) + rect(110, 160, 180, 90) + rect(135, 115, 130, 80);
      for (i = 0; i < 7; i++) s += line(60 + i * 46.6, 250, 60 + i * 46.6, 360, .3);
      for (i = 0; i < 5; i++) s += line(85 + i * 46, 205, 85 + i * 46, 250, .3);
      s += '<path d="M60 250 h25 v-45 h25 v-45 h25 v-45" fill="none" stroke="#101010" stroke-width="1.4"/>';
      return s; } },
    { id: 'glass', cat: 'material', title: 'Black glass', sub: 'Lacquered', svg: function () {
      var s = '<defs><linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d2d2d"/><stop offset=".45" stop-color="#050505"/><stop offset="1" stop-color="#161616"/></linearGradient></defs>';
      s += '<rect width="400" height="430" fill="url(#bg1)"/>';
      s += '<polygon points="-20,300 140,-20 190,-20 30,300" fill="#fff" fill-opacity=".09"/><polygon points="120,460 330,60 350,60 150,460" fill="#fff" fill-opacity=".05"/>';
      s += '<rect x="0" y="0" width="400" height="430" fill="none"/>';
      return s; } },
    { id: 'stone', cat: 'material', title: 'Honed stone', sub: 'Pale grey', svg: function () {
      return '<defs><filter id="tf" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .49  0 0 0 .5 .08"/></filter></defs>' +
        '<rect width="400" height="430" fill="#d9d7d0"/><rect width="400" height="430" filter="url(#tf)"/>' +
        '<line x1="0" y1="215" x2="400" y2="215" stroke="#101010" stroke-opacity=".25" stroke-width=".8"/><line x1="200" y1="0" x2="200" y2="430" stroke="#101010" stroke-opacity=".25" stroke-width=".8"/>'; } },
    { id: 'steel', cat: 'material', title: 'Brushed steel', sub: 'Satin', svg: function () {
      var s = '<defs><linearGradient id="st1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d8d8a"/><stop offset=".3" stop-color="#c9c8c3"/><stop offset=".55" stop-color="#7a7a77"/><stop offset=".8" stop-color="#b9b8b3"/><stop offset="1" stop-color="#6d6d6a"/></linearGradient></defs><rect width="400" height="430" fill="url(#st1)"/>', i, y;
      for (i = 0; i < 90; i++) { y = (i * 4.8 + (i * 37 % 11)).toFixed(1); s += '<line x1="0" y1="' + y + '" x2="400" y2="' + y + '" stroke="' + (i % 2 ? '#fff' : '#000') + '" stroke-opacity="' + (0.04 + (i % 5) * 0.012).toFixed(3) + '" stroke-width=".7"/>'; }
      return s; } }
  ];
  M.tiles = TILES;
  M.renderTile = function (t) {
    var n = ++uid;
    var body = t.svg().replace(/id="(\w+)"/g, 'id="$1_' + n + '"').replace(/url\(#(\w+)\)/g, 'url(#$1_' + n + ')');
    return '<svg viewBox="0 0 400 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + body + '</svg>';
  };
})();
