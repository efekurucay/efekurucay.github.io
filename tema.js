// Tema ve kiyi ilk boyamadan once ayni secimi okur.
(function () {
  var kok = document.documentElement;
  var tercih, dugme;
  try { tercih = localStorage.getItem("tema"); } catch (e) {}

  // NOAA gunes konumu yaklasimi. UTC ve Antalya koordinatlariyla ziyaretcinin
  // saat diliminden bagimsiz, mevsime gore degisen bir isik elde edilir.
  function isik() {
    var an = new Date(), yil = an.getUTCFullYear();
    var bas = Date.UTC(yil, 0, 1), son = Date.UTC(yil + 1, 0, 1);
    var g = 2 * Math.PI * (an - bas - 43200000) / (son - bas);
    var sin = Math.sin, cos = Math.cos, rad = Math.PI / 180;
    var fark = 229.18 * (.000075 + .001868 * cos(g) - .032077 * sin(g)
      - .014615 * cos(2*g) - .040849 * sin(2*g));
    var sapma = .006918 - .399912 * cos(g) + .070257 * sin(g)
      - .006758 * cos(2*g) + .000907 * sin(2*g) - .002697 * cos(3*g) + .00148 * sin(3*g);
    var enlem = 36.91 * rad, boylam = 30.69;
    var dakika = an.getUTCHours() * 60 + an.getUTCMinutes();
    var aci = ((dakika + fark) / 4 + boylam - 180) * rad;
    var yukseklik = Math.asin(sin(enlem)*sin(sapma) + cos(enlem)*cos(sapma)*cos(aci)) / rad;
    return yukseklik < -5 ? "gece" : yukseklik < 10 ? "alaca" : "gunduz";
  }

  function koyuMu() { return kok.dataset.tema === "koyu"; }

  function uygula() {
    var vakit = isik();
    kok.dataset.isik = vakit;
    kok.dataset.tema = tercih || (vakit === "gece" ? "koyu" : "acik");
    if (!dugme) return;
    dugme.setAttribute("aria-pressed", String(koyuMu()));
    dugme.title = kok.lang === "tr"
      ? (koyuMu() ? "Açık temaya geç" : "Koyu temaya geç")
      : (koyuMu() ? "Switch to light theme" : "Switch to dark theme");
  }
  uygula();
  setInterval(uygula, 60000);
  document.addEventListener("visibilitychange", uygula);

  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.querySelector("nav");
    if (!nav) return;
    dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "tema";
    var ad = kok.lang === "tr" ? "grod · Koyu tema" : "grod · Dark theme";
    dugme.setAttribute("aria-label", ad);
    // grod/brand/grod-wordmark.svg. Dar ekranda stil.css genisligi daraltir,
    // slice kalanini keser, yalnizca "g" (logonun kendisi) gorunur.
    dugme.innerHTML = '<svg viewBox="0 -4 54 26" preserveAspectRatio="xMinYMid slice" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">'
      + '<circle cx="7" cy="9" r="5"/><path d="M12 4v11.5a5 5 0 0 1-5 5H4"/>'
      + '<path d="M17.5 14V9a5 5 0 0 1 5-5"/>'
      + '<circle cx="31.5" cy="9" r="5"/>'
      + '<circle cx="47" cy="9" r="5"/><path d="M52 -2.5V14"/>'
      + '</svg>'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>'
      + '<g><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g></svg>';

    uygula();
    dugme.addEventListener("click", function () {
      tercih = koyuMu() ? "acik" : "koyu";
      try { localStorage.setItem("tema", tercih); } catch (e) {}
      uygula();
    });
    nav.appendChild(dugme);
  });
})();
