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
});
