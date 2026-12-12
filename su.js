document.addEventListener("DOMContentLoaded", function () {
  var tekne = document.querySelector(".yelkenli");
  var yazilar = JSON.parse(document.getElementById("yazilar").textContent);
  var baslangic, tutus, suruklendi;
  tekne.addEventListener("pointerdown", function (e) {
    if (!e.isPrimary || e.button !== 0) return;
    baslangic = e.clientX;
    tutus = baslangic - tekne.getBoundingClientRect().left;
    suruklendi = false;
    tekne.setPointerCapture(e.pointerId);
  });
  tekne.addEventListener("pointermove", function (e) {
    if (!tekne.hasPointerCapture(e.pointerId)) return;
    if (Math.abs(e.clientX - baslangic) < 5 && !suruklendi) return;
    suruklendi = true;
    var alan = tekne.parentElement.getBoundingClientRect();
    tekne.style.setProperty("--konum", (e.clientX - alan.left - tutus) / alan.width * 100 + "%");
  });
  tekne.addEventListener("click", function (e) {
    if (suruklendi && e.detail) e.preventDefault();
    else if (yazilar.length) tekne.href = yazilar[Math.floor(Math.random() * yazilar.length)];
  });

  var deniz = tekne.parentElement;
  var tuval = deniz.querySelector("canvas");
  var su = tuval.getContext("2d");
  var azalt = matchMedia("(prefers-reduced-motion: reduce)");
  var halkalar = [], sonIz = 0, sonKare = 0, kare, gorunur;
  var en, boy;

  new ResizeObserver(function () {
    en = tuval.clientWidth;
    boy = tuval.clientHeight;
    var oran = Math.min(devicePixelRatio, 2);
    tuval.width = en * oran;
    tuval.height = boy * oran;
    su.scale(oran, oran);
  }).observe(tuval);

  function dalga(e) {
    if (azalt.matches || !e.isPrimary) return;
    var an = performance.now(), dokunus = e.type === "pointerdown";
    if (!dokunus && an - sonIz < 90) return;
    var alan = tuval.getBoundingClientRect();
    var x = e.clientX - alan.left, y = e.clientY - alan.top;
    if (tekne.hasPointerCapture(e.pointerId)) {
      var govde = tekne.getBoundingClientRect();
      x = govde.left + govde.width / 2 - alan.left;
      y = govde.bottom - alan.top - 3;
    } else if (e.target !== deniz || y < 0 || x < alan.width * .14 * (1 - y / alan.height)) return;
    sonIz = an;
    halkalar.push({ x: x, y: y, an: an, guc: dokunus ? 1 : .45 });
  }
  deniz.addEventListener("pointerdown", dalga);
  deniz.addEventListener("pointermove", dalga);

  function ciz(an) {
    kare = requestAnimationFrame(ciz);
    if (!en || an - sonKare < 32) return;
    sonKare = an;
    su.clearRect(0, 0, en, boy);
    // Ufka yaklastikca isik kirintilari kisalir.
    su.fillStyle = "#fff7d7";
    for (var i = 0; i < en / 3; i++) {
      var derinlik = (i * .618) % 1;
      var faz = i * 7.3 + an * (.0016 + .001 * derinlik);
      var x = (i * .4142 % 1) * en + 4 * Math.sin(faz);
      if (x < en * Math.max(.04, .14 * (1 - derinlik)) || x > en * .95) continue;
      var y = derinlik * boy + 1.4 * Math.cos(faz);
      var parilti = Math.max(0, Math.sin(faz * 1.7));
      su.globalAlpha = .75 * parilti * parilti;
      su.fillRect(x, y, (3 + 10 * derinlik) * parilti, .65 + derinlik);
    }
    while (halkalar.length && an - halkalar[0].an > 1600) halkalar.shift();
    halkalar.forEach(function (h) {
      // Ayni merkezden aralikla cikan tepeler yayildikca soner.
      for (var j = 0; j < 3; j++) {
        var t = (an - h.an - j * 160) / 1280;
        if (t <= 0 || t >= 1) continue;
        var r = 3 + t * (42 + 36 * h.guc);
        su.globalAlpha = h.guc * (1 - t) * (1 - j * .2);
        su.beginPath();
        su.ellipse(h.x, h.y, r, r * .28, 0, 0, 2 * Math.PI);
        su.strokeStyle = "rgba(0,55,77,.5)";
        su.lineWidth = 2.5;
        su.stroke();
        su.strokeStyle = "#e1ffff";
        su.lineWidth = 1.2;
        su.stroke();
      }
    });
  }

  function oynat() {
    cancelAnimationFrame(kare);
    if (gorunur && !azalt.matches) kare = requestAnimationFrame(ciz);
    else {
      halkalar.length = 0;
      su.clearRect(0, 0, en, boy);
    }
  }
  azalt.addEventListener("change", oynat);
  new IntersectionObserver(function (kayitlar) {
    gorunur = kayitlar[0].isIntersecting;
    oynat();
  }).observe(tuval);
});
