# Şirket Halleri A.Ş.

YouTube için 2D ofis komedisi serisi. Her bölüm `bolumler/` altındaki tek bir JSON dosyasından üretilir.

```bash
python3 uret.py bolumler/01.json
```

Çıktılar `cikti/` klasörüne yazılır (git'e girmez): `sirket-halleri-01.mp4`, `01.srt`, `01-kapak.png`.
Yalnızca sesi ve zaman çizelgesini üretmek için `--sadece-ses` ekleyin.

Gerekenler: Python 3 + numpy, Node + Playwright (Chromium), ffmpeg, Inter ve Noto Color Emoji yazı tipleri.
Google Text-to-Speech anahtarı gerekiyorsa `GOOGLE_API_KEY` ortam değişkeninden okunur; dosyaya yazmayın.

- `motor/karakterler.js`: sabit kadro, pozlar (`POZ`) ve mimikler (`MIMIK`)
- `motor/motor.js`: ofis, kamera, telefon ekranı, jenerik, bitiş ekranı, kapak
- `uret.py`: karakter sesleri (`SES`), efektler, müzik, miksaj

Yeni bölüm için `01.json` dosyasını örnek alın. Telefon ekranındaki mesajlar ve kapak yazısı şu an 1. bölüme özeldir (`sohbet` ve `kapak`).
