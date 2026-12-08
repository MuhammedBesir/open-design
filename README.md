# Tasarım Stilleri

**getdesign.md'nin ücretsiz ve açık kaynak benzeri.** 134 tasarım stilini canlı önizlemeleriyle bir arada gösterir. Beğendiğin stili tek cümleyle kendi projene uygularsın.

👉 **Siteye göz at: [tasarim-stilleri.vercel.app](https://tasarim-stilleri.vercel.app)**

![Ana sayfa](docs/gorseller/ana-sayfa.png)

## Neler var?

- **134 stil:** Airbnb, Apple, Notion, Linear, Stripe ve daha fazlasından esinlenilmiş stiller, ayrıca topluluğun özgün tasarımları.
- **Canlı önizleme:** Her stil, aynı telefon ve masaüstü ekranında çizilir. Böylece stilleri kolayca kıyaslarsın.
- **Karşılaştır:** Birkaç stili yan yana koy, hangisinin sana uyduğunu gör.
- **Ücretsiz:** Üyelik, giriş ya da reklam yok. Her şey açık kaynak.

![Stilleri karşılaştır](docs/gorseller/karsilastir.png)

## İlk özgün stil: ESTÜ Yemekhane

Telefon öncelikli bir tasarım: turuncu başlık bandı, beyaz yuvarlak kartlar ve pastel kategori ikonları.

![ESTÜ Yemekhane](stiller/estu-yemekhane/ekranlar/demo.gif)

## Claude ile kullan

Önce skill'i bir kez kur:

```bash
git clone https://github.com/MuhammedBesir/tasarim-stilleri ~/.tasarim-stilleri && mkdir -p ~/.claude/skills && ln -s ~/.tasarim-stilleri/skill/stil ~/.claude/skills/stil
```

Sonra Claude Code'a şunlardan birini söylemen yeterli:

- *"ESTÜ Yemekhane stilini bu projeye uygula"*
- *"Bu projeden stil çıkar ve gönder"*
- *"stripe.com sitesinden stil çıkar"*

## Katkı ver

Kendi stilini eklemek ya da siteyi geliştirmek ister misin? [Katkı rehberine](KATKI.md) göz at. En kolay yolu Claude'a *"bu projeden stil çıkar ve gönder"* demek.

## Teşekkürler

- [awesome-design-md](https://github.com/VoltAgent/awesome-design-md): esinlenilmiş stillerin DESIGN.md dosyaları (MIT)
- [Google DESIGN.md](https://github.com/google-labs-code/design.md): stil dosyalarının biçimi
- [dembrandt](https://github.com/dembrandt/dembrandt): sitelerden stil çıkarma aracı

Lisans: [MIT](LICENSE)
