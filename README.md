# policetakip
police takip yazılım

## Mağaza anons sayfası (`anons/`)

`anons/index.html` açılır, anons adına basınca ses çalar. Yayınlamak için yalnızca `anons/anons.html` dosyasını yükleyin; sesler içindedir.

- Hazır bir sesi kendi kaydınızla değiştirmek: `anons/sesler/` içindeki mp3'ün üzerine aynı adla yazıp `python3 anons/uret.py` çalıştırın.
- Metin değiştirmek veya anons eklemek: `anons/anonslar.json` dosyasını düzenleyip `python3 anons/uret.py <id>` çalıştırın.
