/* Shared animation loop. One requestAnimationFrame for everything; subscribers
   only run while flagged active (on screen and tab visible). */
(function () {
  var M = (window.Meridian = window.Meridian || {});
  var subs = [];
  var raf = 0;
  var last = 0;

  function frame(ts) {
    raf = 0;
    var dt = Math.min(Math.max((ts - last) / 1000, 0), 0.1);
    last = ts;
    var any = false;
    for (var i = 0; i < subs.length; i++) {
      var s = subs[i];
      if (s.active) {
        s.tick(dt, ts);
        any = true;
      }
    }
    if (any) raf = requestAnimationFrame(frame);
  }

  M.loop = {
    add: function (s) {
      subs.push(s);
    },
    remove: function (s) {
      var i = subs.indexOf(s);
      if (i >= 0) subs.splice(i, 1);
    },
    kick: function () {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    },
    stop: function () {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
  };
})();
