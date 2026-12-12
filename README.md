# efekurucay.com

Elle yazılmış statik site. Framework yok, derleme adımı yok, veritabanı yok.
Tarayıcı dosyaları olduğu gibi açar.

## Yapı

```
index.html            dil seçimi (tarayıcı diline göre yönlendirir, tercih hatırlanır)
stil.css              tüm stil (max-width + print)
dil.js                dil tercihini hatırlar
tema.js               nav'a grod modu düğmesi koyar (açık/koyu), seçimi hatırlar
su.js                 suyun hareketini ve yelkenliyle etkileşimi yönetir
ada.js                karşılama, davet ve asistan yanıtları için konuşma balonu
robots.txt            her şey serbest, sitemap'i gösterir
sitemap.xml           üretilir (lastmod git'ten)
CNAME .nojekyll       GitHub Pages
tr/  en/              iki dil, simetrik
  <yıl>/<ay>/<slug>/  her giriş bir klasör + index.html
  arsiv|archive/      tam liste + arama
  hakkinda|about/     
  now/                tarihli kısa durum yazısı
  cv/                 
bin/uret.py           liste sayfalarını, geçmiş sayfalarını ve sitemap'i üretir
```

## Yeni giriş

1. `tr/<yıl>/<ay>/<slug>/index.html` yaz (varsa `en/...` karşılığı).
   `<meta name="tur">`, `<meta name="ozet">`, `<meta name="etiket">` doldur.
   İki dil birbirine `<link rel="alternate" hreflang>` ile bağlanır.
2. `python3 bin/uret.py` çalıştır — ana sayfa, arşiv, yıl/ay indekslerini ve
   `sitemap.xml`'i tazeler.
   Script sadece `<!-- URETILDI:BAS -->` ile `<!-- URETILDI:SON -->` arasını değiştirir;
   elle yazılan her şey yerinde kalır. Script silinse site yaşar.

## Türler

`yazı` · `proje` · `not` · `terk` · `müzik`

İngilizce girişlerde: `writing` · `project` · `note` · `abandoned` · `music`

Listede olmayan bir tür arşivde "Diğer" başlığı altına düşer, kaybolmaz.

## Yerelde bakmak

```
python3 -m http.server 8000
```

## Şu sıralar

`/now/` dil seçimini izler. `tr/now/index.html` ve `en/now/index.html` içindeki
metin ve tarih birlikte elle güncellenir.

## Antalya kıyısı

Human ve Agent aynı menüyü, başlığı ve yazı sütununu paylaşır. Human
görünümünde `stil.css` sütun genişliğine ve temaya göre `assets/antalya*.webp`
çizimlerinden birini gösterir. `tema.js`, [Antalya koordinatları](https://ungegn.un.org/dashboard/cities/details?id=2881)
ve [NOAA formülleri](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) ile
yaklaşık güneş yüksekliğini tarayıcıda hesaplar. Kayıtlı tercih yoksa site
Antalya’da gece olduğunda koyu temaya geçer. grod ile yapılan seçim saatten
bağımsız olarak saklanır. Koyu temada kıyı ay ışığında görünür. Açık temada
gündüz çizimi kullanılır, şafak ve gün batımında sıcak tonlar eklenir.

Suya dokununca halkalar yayılır. Yelkenliyi yatay sürükleyince suda iz kalır.
Hareket azaltma tercihi açıksa su ve yelkenli sabit durur, sürükleme çalışır.
Yelkenliye tıklayınca sayfanın dilinde rastgele bir yazı açılır.
`bin/uret.py` yazı adreslerini ana sayfadaki `yazilar` listesine ekler.
JavaScript kapalıyken yelkenli arşivi açar.

`assets/akdenizos-ada.svg` adayı ve AkdenizOS’un palmiye logosunu,
`assets/efe-ada.webp` oturan figürü gösterir.
Adaya tıklamak [AkdenizOS’u](https://akdenizos.org/) açar. Ada göründüğünde
karşılama mesajı bir kez yazılır. Balona tıklayınca davet mesajı yazılır.
Mesaj bittikten 1,2 saniye sonra katılım bağlantısı görünür. Hareket azaltma
tercihinde metin ve bağlantı beklemeden gösterilir.

Soru alanı Docentic’e bağlıdır. Soru sorulunca karşılama animasyonu durur.
Bekleme durumu, araç çağrıları ve yanıt aynı balonda görünür. Uzun yanıtlar
balon içinde kaydırılır.
