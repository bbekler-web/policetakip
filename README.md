# policetakip
police takip yazılım

## Mağaza anons sayfası (`anons/`)

Anons adına basınca ses çalar. PHP destekli bir sunucu gerekir.

1. `anons/` klasörünün içine `sifre.php` oluşturun: `<?php return 'şifreniz';` (depoya eklenmez).
2. `anons/` klasörünü `sesler/` ile birlikte siteye yükleyin. Klasör ve `sesler/` PHP tarafından yazılabilir olmalı.
3. Sayfadaki "Anons ekle / sil" bölümünden yeni anonsları ekleyin. Ses `sesler/` klasörüne, adı `anonslar.json` dosyasına yazılır.

Siteyi sonradan güncellerken `anonslar.json` ve `sesler/` üzerine yazmayın; siteden eklenen anonslar oradadır.

### Radyo

`muzik/` klasöründeki her ses dosyası radyoda karışık sırayla çalar; dosya adı şarkı adıdır. Şarkılar siteden ya da hosting panelinden eklenebilir. Anons sırasında müzik kısılır. `.user.ini` yükleme sınırını 32 MB yapar.

### Uzaktan yönetim

Mağaza bilgisayarında `index.html` açılıp Yönetim bölümünden "Bu cihazı uzaktan yönet" denir. Sonra `kumanda.html` herhangi bir telefondan şifreyle açılır. Komutlar `uzak.php` dosyası üzerinden gider (sunucuda oluşur, depoya eklenmez); klasör yazılabilir olmalıdır.

`magaza-bilgisayari/Magaza-Anons-Baslat.bat` Windows Başlangıç klasörüne koyulursa sayfa açılışta kendiliğinden, ses izniyle açılır.
