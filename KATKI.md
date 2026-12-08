# Katkı Rehberi

Bu depoya stil eklemek çok kolay. İki yolun var:

## En kolay yol: Claude'a söyle

Claude Code'da `stil` skill'i kuruluysa tek cümle yeterli:

- "Bu projeden stil çıkar ve gönder."
- "Şu siteden stil çıkar ve gönder: https://ornek.com"
- "Koleksiyondaki stilleri listele."

Skill, DESIGN.md ve stil.json'u üretir, kontrolü çalıştırır ve önizlemeyi sana gösterir. Onaylarsan gönderir.

## Elle eklemek

1. `stiller/` altına yeni bir klasör aç. Klasör adı küçük harf ve tire biçiminde olsun (`linear-app` gibi).
2. Klasörün içine şunları koy:

```
stiller/<ad>/
  DESIGN.md      stili tarif eden dosya (Google DESIGN.md biçimi)
  stil.json      künye bilgisi
  ikonlar/       ikonlar (varsa, tek tek .svg)
  ekranlar/      ekran görüntüleri (varsa)
  stil.css       web projelerinde stilin CSS'i (varsa)
  onizleme/      gerçek ekranlar (varsa)
```

3. `stil.json` örneği:

```json
{
  "ad": "Benim Uygulamam",
  "tur": "ozgun",
  "sahip": "kullanici-adin",
  "tarif": "Kısa tek cümlelik açıklama.",
  "etiketler": ["telefon", "koyu"],
  "kaynak": { "ad": "Benim Uygulamam", "url": "https://github.com/..." },
  "alinti": null,
  "lisans": "MIT"
}
```

## Kurallar

- **Esinlenilmiş stil:** `tur` `esinlenilmis` ise `kaynak` zorunludur (stilin çıkarıldığı sitenin adı ve adresi). Stilin sayfasında "resmi bir bağı yoktur" notu görünür.
- **Logo ve marka malzemesi yok:** Logo, marka görseli ve font dosyaları depoya konmaz. DESIGN.md'de yazı tipinin adı geçebilir.
- **Kaldırma talebine uyulur:** Bir marka kaldırılmasını isterse ilgili stil kaldırılır.
- **Boyut sınırları:** Tek dosya en fazla 2 MB, stil klasörü toplamı en fazla 5 MB.
- **Her stilin önizlemesi olur:** Eksik değerler otomatik doldurulur, sayfa bozulmaz.

## Otomatik kontrol (CI)

Her pull request'te ve push'ta GitHub Actions şunları denetler:

- `DESIGN.md` ve `stil.json` var mı?
- DESIGN.md lint'ten hatasız geçiyor mu?
- `stil.json` geçerli mi, `esinlenilmis` ise `kaynak` dolu mu?
- Klasör adı geçerli biçimde mi?
- Dosya boyutları sınırın altında mı, izin verilmeyen dosya türü var mı?
- Site hatasız oluşuyor mu?

Hataları yerelde görmek için `npm test && npm run kontrol && npm run build` çalıştır.
