# Şirket Halleri A.Ş.

YouTube için 2D ofis komedisi serisi. Her bölüm `bolumler/` altındaki tek bir JSON dosyasından üretilir.

```bash
python3 uret.py bolumler/01.json
```

Çıktılar `cikti/` klasörüne yazılır (git'e girmez): `sirket-halleri-01.mp4`, `01.srt`, `01-kapak.png`.
Yalnızca sesi ve zaman çizelgesini üretmek için `--sadece-ses` ekleyin.

Gerekenler: Python 3 + numpy, Node + Playwright (Chromium), ffmpeg, Inter ve Noto Color Emoji yazı tipleri.
Google Text-to-Speech anahtarı gerekiyorsa `GOOGLE_API_KEY` ortam değişkeninden okunur; dosyaya yazmayın.

- `karakterler/`: sabit kadro. `referans.webp` onaylı referans seti; PNG'ler ondan ayrılmış baş, gövde ve bacak katmanları, `parcalar.json` ölçüleri
- `kanal/`: YouTube banner, profil resmi, yazılı logo ve filigran. `node motor/kanal.mjs` ile yeniden üretilir
- `yayin/`: başlık, açıklama, etiket ve çeviriler (`01-metinler.md`), dört dilde altyazı
- `uretim/`: PNG'leri referans setinden kesen betikler (`kes.py`, `parca.py`). Kaynak olarak 4 kat büyütülmüş referans görseli `x4.png` ve `spr/kutu_ilk.json` ister; bölüm üretirken gerekmez
- `motor/karakterler.js`: pozlar (`POZ`), konuşma, göz ve aksesuarlar
- `motor/motor.js`: ofis, kamera, telefon ekranı, simit, jenerik, bitiş ekranı, kapak
- `uret.py`: karakter sesleri (`SES`), efektler, müzik, miksaj

**Üretim standardı:** her bölümde aynı yüz, saç, kıyafet, renk paleti ve vücut oranları. Yalnızca mimikler ve hareketler değişir. Simit her bölümde bir kez görünür.

Shorts: bölüm dosyasında `"dikey": true` olunca video 1080x1920 çizilir, ekrana altyazı basılır (`bolumler/01-short.json`).

2. bölümün toplantı odası `motor/oda.js` dosyasında (`"mekan": "toplanti"`).

Jenerik 2 saniyedir: `{"card": "jenerik", "bekle": 2.0}`. 3 saniyeden kısa olunca animasyon hızlanır.

Yeni bölüm için `01.json` dosyasını örnek alın. Kapak yazısı şu an 1. bölüme özeldir (`kapak`).
