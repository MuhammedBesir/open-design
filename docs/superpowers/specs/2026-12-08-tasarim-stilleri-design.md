# Tasarım Stilleri — Tasarım Belgesi

Tarih: 2026-12-08
Çalışma adı: `tasarim-stilleri` (son ad henüz belli değil)

## Amaç ve neden

**getdesign.md'nin ücretsiz ve açık kaynak bir benzeri.** Bir sürü tasarım stilini tek yerde toplayan, her stilin görsel önizlemesini ücretsiz gösteren ve herkesin katkı verebildiği bir site, depo ve Claude Code skill'i.

**Nasıl başladı:** Kullanıcı ESTÜ Yemekhane uygulamasının stilini çok beğendi ve beğendiği stilleri yeni projelerde kullanmak istedi.
- Hazır araçları inceledi. getdesign.md'nin tasarımlarını iyi buldu ama ücretli abonelik istemesini kötü buldu.
- Diğer araçları (Google DESIGN.md, awesome-design-md, anydesign, dembrandt) görsel olmadığı için inceleyemedi.

**Temel bulgu:** getdesign.md'deki stil dosyalarının kendisi açık kaynak. awesome-design-md deposunda MIT lisanslı 134 DESIGN.md dosyası var. Ücretli olan sadece önizlemeler. Bu dosyalardan önizleme çizmenin mümkün olduğu sohbette denendi ve gösterildi.

**Neden tarif:** Kullanıcının projeleri karışık olacak: web, React, mobil, sunum. Bu yüzden stiller tek bir teknolojiye bağlı **kod** olarak değil, her teknolojide yeniden kurulabilen **tarif** olarak saklanır. Biçim olarak Google'ın açık DESIGN.md biçimi kullanılır.

## Hedefler

1. **Stil koleksiyonu:** Herkese açık, MIT lisanslı GitHub deposu (`MuhammedBesir/tasarim-stilleri`). İki tür stil içerir:
   - **Esinlenilmiş:** Ünlü sitelerden çıkarılmış stiller. İlk olarak awesome-design-md'deki 134 stil kaynak gösterilerek alınır.
   - **Özgün:** İnsanların kendi tasarımları. İlki ESTÜ Yemekhane.
2. **Web sayfası (getdesign.md karşılığı):** Vercel'de, ücretsiz, girişsiz. Her stilin önizlemesi, paleti ve indirme düğmeleri herkese açık.
3. **Claude Code skill'i (`stil`):** Herkesin kurabileceği bir skill. Şu işleri yapar:
   - stili bir projeye uygulamak
   - bir projenin kodundan stil çıkarmak
   - bir sitenin adresinden stil çıkarmak
   - çıkarılan stili koleksiyona göndermek
   - stilleri listelemek
4. **Topluluk katkısı:**
   - Türkçe katkı rehberi.
   - Her katkıyı otomatik kontrol eden GitHub Actions adımı.
   - Her pull request için Vercel önizleme bağlantısı.

## Hedef dışı

- Kullanıcı hesabı, giriş ya da site üzerinden stil yükleme. Katkılar GitHub pull request'leriyle gelir.
- Sitenin kendisinin bir adresten stil çıkarması. Tarayıcı çalıştırmak ücretsiz Vercel'de ağır ve kırılgan olur. Çıkarma işini skill yapar; site sadece "Claude'a şunu söyle" talimatını gösterir.
- Kurulabilir bir CSS ya da bileşen paketi (npm, pip).
- Kendi tarif biçimimizi icat etmek.

## Kesinlikle olmaması gerekenler

- Ücretli üyelik, giriş zorunluluğu ya da reklam. Projenin var olma sebebi bu.
- Önizlemesi olmayan, sadece metinden oluşan stil.
- Stili uyguladıktan sonra projenin kaynak stile "benzer ama farklı" görünmesi. Renkler, köşe yuvarlaklığı, yazı tipi ve kalınlıklar birebir aynı olmalı.
- Var olan bir projeyi kullanıcı istemeden baştan yazmak.
- Esinlenilmiş bir stili resmi marka malzemesiymiş gibi sunmak. Markaların logo ve görselleri depoya konmaz.
- Teknik ağırlıklı README. Ortam değişkeni tablosu ya da uzun kurulum adımları olmamalı.

## Kısıtlar ve kullanıcı tercihleri

- Kullanıcıyla Türkçe konuşulur. Sayfa, README, katkı rehberi ve skill mesajları Türkçedir.
- README'ler basit, anlaşılır, görselli ve videolu olur.
- Commit mesajları kısa ve sade olur. Güvenlik ayrıntısı ya da deneme adımı yazılmaz.
- Depo herkese açıktır. Yayın Vercel'de yapılır (kullanıcının seçimi). Vercel hesabı Claude'a bağlı.
- awesome-design-md MIT lisanslıdır. Alınan dosyalarda telif notu korunur, README'de ve stil sayfalarında kaynak gösterilir.
- Kaynak proje: `/home/MuhammedBesir/yemekhane`.
  - `ui.py`: CSS değişkenleri, gece modu, `IC` kategori ikonları, `SVG` arayüz ikonları.
  - `sablonlar.py`: ekran şablonları.
  - `docs/`: `ana.png`, `menu.png`, `rez.png`, `giris.png`, `demo.gif`.

## Değerlendirilen yaklaşımlar

1. **Ayrı GitHub deposu, web sayfası ve skill (seçilen).** Stiller DESIGN.md biçiminde depoda durur, sayfa depodan beslenir, skill uygular ve ekler. Görsel, yedekli, her teknolojiyle çalışır ve topluluğa açık.
2. **Sadece skill, depo yok.** Görsel bir site ve topluluk olmaz. Elendi.
3. **Hazır kod paketi.** Sadece web projelerinde çalışır. Elendi.

Kullanıcı 1'i seçti. Sonra şunları ekledi:
- bir web sayfası
- yayın için Vercel
- açık kaynak ve topluluk katkısı
- projenin bir "açık kaynak getdesign.md" olması
- ünlü sitelerden çıkarılmış stillerin koleksiyonda yer alması

## Kararlaştırılanlar

### Depo yapısı

```
tasarim-stilleri/
  README.md                  resimli; sayfa bağlantısı, öne çıkan stiller, "Claude'a şunu söyle" örnekleri, kaynak teşekkürü
  KATKI.md                   katkı rehberi (Türkçe)
  LICENSE                    MIT (+ awesome-design-md telif notu)
  stiller/
    estu-yemekhane/
      DESIGN.md              Google DESIGN.md biçimi
      stil.json              künye (aşağıda)
      ikonlar/               her ikon ayrı .svg (varsa)
      ekranlar/              ekran görüntüleri ve video (varsa)
      stil.css               çekirdek CSS (yalnızca web kaynaklı özgün stillerde)
      onizleme/              stile özel gerçek ekranlar (isteğe bağlı)
    airbnb/ ...              awesome-design-md'den alınanlar
  araclar/                   içe aktarma ve kontrol betikleri
  site/ ...                  web sayfası
  skill/stil/SKILL.md        Claude Code skill'i
  .github/workflows/         otomatik kontrol
```

Stil listesi `stiller/` klasöründen otomatik çıkarılır. Elle tutulan bir liste yoktur, bu yüzden katkılar birbiriyle çakışmaz.

### stil.json (her stilde)

- `ad`: görünen ad
- `tur`: `ozgun` ya da `esinlenilmis`
- `sahip`: stili ekleyenin GitHub kullanıcı adı
- `tarif`: tek cümle
- `etiketler`: örneğin `telefon`, `koyu`, `turuncu`, `finans`
- `kaynak`: Esinlenilmiş stilde zorunlu, stilin çıkarıldığı sitenin adresi. Özgün stilde isteğe bağlı, kaynak projenin bağlantısı.
- `alinti`: İsteğe bağlı. Başka bir açık kaynak koleksiyondan alındıysa oranın adı, bağlantısı ve lisansı.
- `lisans`: varsayılan MIT

### awesome-design-md'den içe aktarma (benim kararım)

- `araclar/` altında bir içe aktarma betiği olur. Her stil için:
  - DESIGN.md'yi `stiller/<ad>/` altına kopyalar,
  - `stil.json`'u otomatik oluşturur (`tur: esinlenilmis`, `alinti: awesome-design-md`, etiketler DESIGN.md'den),
  - dosyayı lint'ten geçirir ve sorunlu olanları raporlar.
- Betik tekrar çalıştırılabilir. Kaynak depo güncellendiğinde yeni ve değişen stiller çekilir. Elle düzeltilmiş dosyalar ezilmez.
- Lint'ten geçemeyen stiller hemen alınmaz, bir listeye yazılır.

### Esinlenilmiş stiller için kurallar (benim kararım)

- Her esinlenilmiş stil sayfasında görünür bir not bulunur: "Bu stil X sitesinden esinlenilmiştir. X ile resmi bir bağı yoktur."
- Logo, marka görseli ve marka yazı tipi dosyaları depoya konmaz. DESIGN.md'de yazı tipinin adı geçebilir.
- Bir marka kaldırılmasını isterse stil kaldırılır. Bu KATKI.md'de yazılıdır.

### ESTÜ Yemekhane DESIGN.md

**Değerler** tahminle değil, doğrudan `ui.py`'den alınır:
- Renkler: `--p` #f2542d, `--ps` #fff0eb, `--ink` #14213d, `--mut` #6b7385, `--line` #edf0f4, `--bg` #f5f6f8, `--card` #fff. Ayrıca ok, kırmızı ve gölge değerleri.
- Gece renkleri `colors.dark` grubunda (lint bunu kabul ediyor).
- Yazı tipi: Plus Jakarta Sans, 400–800.
- Köşe yuvarlaklıkları: kodda kullanılan tüm değerler (9–22 px ve %50).
- Yan boşluk 16 px, sayfa genişliği en fazla 560 px.

**Bileşenler:**
- başlık bandı ve üstüne binen kart (`.hd` + `.wal`)
- kart
- butonlar
- gün seçici
- yemek kartı ızgarası
- liste satırı
- etiketler
- bilgi kutusu
- mesajlar
- alt 4 sekmeli gezinme
- alt sayfa üst çubuğu
- giriş formu

**Overview'un özü** kullanıcının tarifidir:
- telefon öncelikli
- turuncu başlık bandı
- beyaz, yuvarlak köşeli kartlar
- koyu lacivert vurgular
- pastel zeminli kategori ikonları
- altta 4 sekmeli gezinme
- sade ve kalın tipografi

**İkonlar** Components altında anlatılır ve `@ikonlar/...` referanslarıyla bağlanır.
- Tarz: 24×24, dolgusuz, yuvarlak uçlu çizgi, 2–2.2 kalınlık.
- Kategori ikonları `IC` sözlüğündeki pastel zemin ve çizgi rengi çiftleriyle gelir.

Dosya lint'ten hatasız geçmelidir. Yemekhane'ye ayrıca `stil.css` ve gerçek ekran önizlemeleri (ana sayfa, menü, giriş) eklenir.

### Önizleme (benim kararım)

- **Ortak vitrin (her stilde):** DESIGN.md'den otomatik çizilir. İçinde şunlar olur:
  - renk paleti
  - yazı ölçekleri
  - butonlar
  - kartlar
  - ikonlar (varsa)
  - en az bir örnek telefon ekranı ve bir masaüstü ekranı

  Sohbette gösterilen dokuz stilli karşılaştırma sayfası bunun ilk taslağıdır. Ekranlar her stilde aynı olur, böylece stiller kolayca karşılaştırılır.
- **Gerçek ekranlar (isteğe bağlı):** Stilin `onizleme/` klasöründe varsa ayrıca gösterilir.
- **Gündüz/gece düğmesi:** Stilde gece renkleri varsa kullanılır.
- **Eksik değerler:** Bazı stillerde bazı değerler (örneğin yüzey ya da çizgi rengi) eksik olabilir. Vitrin bunları makul varsayılanlarla doldurur, sayfa bozulmaz.

### Web sayfası

**Ana sayfa:**
- Stil kartları. Her kartta küçük önizleme, ad, tür rozeti (özgün / esinlenilmiş) ve sahip.
- Arama kutusu.
- Etiket ve tür filtresi.

**Stil sayfası:**
- Vitrin ve varsa gerçek ekranlar.
- Renk paleti: tıklayınca kopyalanır.
- İkonlar: tek tek indirilir.
- Ekran görüntüleri ve video.
- "DESIGN.md'yi kopyala" ve "İndir (zip)" düğmeleri.
- "Claude'a şunu söyle" talimatı.
- Esinlenilmiş stillerde kaynak notu.

**Karşılaştırma sayfası:** Seçilen birkaç stilin aynı ekranını yan yana gösterir. Sohbette kullanıcıya en çok yarayan görünüm buydu.

**Diğer:**
- **Dil:** Türkçe.
- **Sayfanın kendi tasarımı:** Yemekhane stilinden türetilir. Telefonda da düzgün görünür.
- **Güncelleme:** `stiller/` altına klasör eklenince sayfa kendiliğinden güncellenir.
- **Yayın:** Vercel. Her push'ta otomatik yayın, her pull request'te önizleme bağlantısı.
- **Hız:** 134'ten fazla stil olduğu için kartlardaki küçük önizlemeler sayfayı yavaşlatmamalı.

### Otomatik kontrol (GitHub Actions)

Her pull request'te ve her push'ta:
- Her stilde `DESIGN.md` ve `stil.json` var mı?
- DESIGN.md lint'ten hatasız geçiyor mu?
- `stil.json` geçerli mi? Esinlenilmiş stilde `kaynak` dolu mu?
- Klasör adı küçük harf ve tire biçiminde mi?
- Dosya boyutları sınırın altında mı?
- Site hatasız oluşuyor mu?

### Skill (`stil`)

**Kurulum:**
- Herkes için tek adım olmalı.
- Skill stilleri GitHub'daki depodan okur, bir bilgisayar klasörüne bağlı değildir.
- Kullanıcının bilgisayarında depo `/home/MuhammedBesir/tasarim-stilleri` klasöründe durur.

**Uygula:**
- **Yeni proje:** Stilin dosyalarını kopyalar, sonra arayüzü projenin teknolojisiyle tarife göre kurar.
- **Arayüzü olan mevcut proje (kullanıcının seçimi):**
  - Sadece altyapıyı kurar: renkler, yazı tipi, ikonlar, CSS.
  - Ekranlara dokunmaz.
  - Sonunda "Tüm ekranları da çevireyim mi?" diye sorar.
- Stil bulunamazsa benzer stilleri listeler.

**Koddan çıkar:**
- Projenin CSS, şablon ve tema dosyalarını okur. Değerleri koddan alarak DESIGN.md ve `stil.json` üretir (`tur: ozgun`).
- İkonları ayrı dosyalara çıkarır.
- Ekran görüntüsü yoksa kullanıcıdan ister. Bu zorunlu değil.

**Siteden çıkar:**
- Adres verilince dembrandt ile (`--design-md`, gerekirse `--dark-mode` ve `--mobile`) ham değerleri ve ekran görüntüsünü alır.
- Claude bunları DESIGN.md'ye dönüştürüp düzenler. `tur: esinlenilmis` ve `kaynak` alanlarını doldurur.

**Gönder (iki çıkarma yolu için ortak):**
- Lint'ten geçirir ve vitrini kullanıcıya gösterir.
- Onay gelince gönderir:
  - depo sahibi doğrudan push eder,
  - diğer herkes fork açıp pull request gönderir (`gh` ile).

**Listele:** Stilleri, türlerini ve sayfa bağlantısını gösterir.

### README ve KATKI.md

**README:**
- kısa ve Türkçe
- iki cümlelik açıklama
- sayfa bağlantısı
- öne çıkan stillerin görselleri ve demo videosu
- "Claude'a şunu söyle" örnekleri
- katkı bağlantısı
- awesome-design-md ve Google DESIGN.md'ye teşekkür

Teknik tablo olmaz.

**KATKI.md:**
- basit ve görselli
- en kolay yol: Claude'a "bu projeden" ya da "şu siteden stil çıkar ve gönder" demek
- elle eklemek için klasör yapısı
- kurallar: esinlenilmiş stilde kaynak zorunlu, logo ve marka görseli yok, kaldırma talebine uyulur

## Uygulayıcıya bırakılanlar

- **Sayfanın teknolojisi.** Şartlar:
  - elle düzenleme gerektirmeden yeni stil eklenebilmeli,
  - Vercel'de ücretsiz çalışmalı,
  - pull request önizlemeleri çalışmalı,
  - 134'ten fazla stilde hızlı kalmalı.
- Vitrin ekranlarının tam içeriği ve sahte verileri.
- Zip indirmesinin yöntemi.
- `stil.css`'in `ui.py`'den hangi sınıfları alacağı.
- Skill'in kurulum ve depodan okuma yöntemi.
- dembrandt'ın nasıl çağrılacağı (`npx` ya da kurulum).
- Dosya boyutu sınırlarının değerleri.
- Vercel proje adı. Varsayılan `*.vercel.app` adresi yeterli.
