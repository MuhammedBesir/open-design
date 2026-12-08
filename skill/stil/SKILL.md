---
name: stil
description: Tasarım stili koleksiyonunu listele, bir stili projeye uygula, projeden ya da siteden stil çıkar ve çıkarılan stili koleksiyona gönder. Trigger on Turkish+English phrases like "stil uygula", "tasarım stili", "stil çıkar", "design style", "DESIGN.md".
---

# stil — Tasarım Stilleri

Bu skill, açık kaynak tasarım stili koleksiyonunu yönetir. Stiller `stiller/<kimlik>/` altında durur; her klasörde `DESIGN.md` (tarif) ve `stil.json` (künye) vardır. Site: https://tasarim-stilleri.vercel.app

## Repo kökünü bul

1. Bu dosyanın (`SKILL.md`) gerçek dizinini çözümle (symlink'leri takip et).
2. İki seviye yukarı çık: `skill/stil/` → `skill/` → repo kökü.
3. Tüm komutları repo kökünden çalıştır.

Depo her çalışmadan önce güncel olsun:

```bash
cd <repo-kökü> && git pull --ff-only
```

Sessizce çalıştır; hata verirse devam et ve kullanıcıya söyle.

## Listele

`stiller/*/stil.json` dosyalarını oku. Her stil için göster:

- ad (`ad`)
- tür (`tur`: `ozgun` = Özgün, `esinlenilmis` = Esinlenilmiş)
- sahip (`sahip`)
- tarif (`tarif`)
- site bağlantısı: `https://tasarim-stilleri.vercel.app/stil/<kimlik>`

Stil bulunamazsa benzer isimli stilleri öner.

## Uygula

Kullanıcının istediği stilin adını veya kimliğini belirle. `stiller/<kimlik>/` altındaki dosyaları oku.

### Yeni proje

1. `DESIGN.md` dosyasını proje köküne kopyala.
2. Varsa `ikonlar/` klasörünü ve `stil.css`'i projenin asset klasörüne kopyala.
3. Arayüzü projenin mevcut teknoloji yığınıyla, DESIGN.md'deki değerlerle birebir aynı kur. Renkler, yazı tipi, köşe yuvarlaklıkları ve kalınlıklar aynen uygulanır; stil "benzer ama farklı" olmamalı.

### Mevcut UI

Arayüzü olan bir projeye uygularken:

- Yalnızca altyapıyı ekle/değiştir: renk tokenları, yazı tipi, ikonlar, CSS.
- Ekranlara ve bileşen yapısına dokunma; kullanıcı ekranları yeniden yazmanı istemediyse.
- İş bitince mutlaka sor: **"Tüm ekranları da bu stile çevireyim mi?"**

## Koddan çıkar

Kullanıcı bir projenin stilini çıkarmak istiyorsa:

1. Projenin CSS, tema ve şablon dosyalarını oku (renk değişkenleri, fontlar, köşe değerleri, bileşen stilleri).
2. Değerleri yalnızca koddan al; tahmin etme.
3. DESIGN.md'yi Google DESIGN.md bölüm sırasıyla yaz: front matter (`version`, `name`), Overview, Colors, Typography, Layout, Elevation, Components, Do's and Don'ts.
4. `stil.json` yaz: `tur: "ozgun"`, `sahip` = kullanıcının GitHub kullanıcı adı (belirsizse sor), `tarif` tek cümle, `etiketler`, `lisans: "MIT"`, `elle: true`.
5. Satır içi SVG ikonları varsa `ikonlar/<ad>.svg` dosyalarına çıkar (`currentColor` stroke kullan).
6. Kullanıcıdan ekran görüntüsü iste (opsiyonel; `ekranlar/` altına koy).
7. `npx designmd lint` çalıştır; hataları düzelt.

## Siteden çıkar

Kullanıcı bir site adresi verdiyse `dembrandt` kullan. Önce bayrakları doğrula:

```bash
npx dembrandt --help
```

Genel çağrı (bayraklar `--help` çıktısına göre ayarla):

```bash
npx dembrandt <url> --design-md --screenshot <cikti.png>
```

- Koyu tema gerekiyorsa `--dark-mode`; mobil görünüm için `--mobile` ekle.
- Çıkan DESIGN.md'yi temiz, düzenli bir tarife dönüştür; ham değerleri koru.
- `stil.json`: `tur: "esinlenilmis"`, `kaynak: { "ad": "<site adı>", "url": "<adres>" }`, `alinti: null` (dembrandt bir araçtır, kaynak koleksiyon değildir), `sahip`: `gh api user -q .login` çıktısı.
- **Asla logo, marka görseli ya da font dosyası indirme.**
- `npx designmd lint` çalıştır; hataları düzelt.

## Gönder

Her iki çıkarma yolunda da (koddan / siteden) aynı adımlar:

1. `npm run kontrol` çalıştır; hataları düzelt.
2. `npm run build` çalıştır, stil sayfasını aç ve kullanıcıya önizlemeyi göster: `https://tasarim-stilleri.vercel.app/stil/<kimlik>` (veya yerel `dist/` çıktısı).
3. Kullanıcı onaylayınca gönder:
   - **Depo sahibi:** doğrudan `main`'e push et.
   - **Diğer herkes:**
     ```bash
     gh repo fork --clone=false
     # branch aç, dosyaları ekle, commit et
     git commit -m "Yeni stil: <ad>"
     git push <fork> <branch>
     gh pr create
     ```
4. Commit mesajı kısa ve Türkçe olur: `Yeni stil: <ad>`.

## stil.json sözleşmesi

```json
{
  "ad": "ESTÜ Yemekhane",
  "tur": "ozgun",
  "sahip": "MuhammedBesir",
  "tarif": "Telefon öncelikli, turuncu başlık bandı ve beyaz yuvarlak kartlar.",
  "etiketler": ["telefon", "açık", "turuncu"],
  "kaynak": { "ad": "ESTÜ Yemekhane", "url": "https://github.com/MuhammedBesir/estu_yemekhane" },
  "alinti": null,
  "lisans": "MIT",
  "vitrin": { "baslik": "primary" },
  "elle": true
}
```

Kurallar:

- `tur`: `ozgun` ya da `esinlenilmis`.
- `esinlenilmis` ise `kaynak` zorunlu; `kaynak.ad` gerekir, `url` isteğe bağlı.
- `alinti`: null ya da `{ "ad", "url", "lisans" }`.
- `vitrin`: isteğe bağlı; tema slotlarını token adlarına eşler (örn. `"baslik": "primary"`).
- `elle: true` eklediğin stil dosyalarının içe aktarma betiği tarafından ezilmemesini sağlar.
- Boyut sınırları: tek dosya ≤ 2 MB, stil klasörü toplam ≤ 5 MB.
