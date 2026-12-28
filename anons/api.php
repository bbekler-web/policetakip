<?php
// Anons ekler veya siler: ses sesler/ klasörüne, adı anonslar.json'a yazılır.
// Radyo şarkıları için ayrı liste yoktur: muzik/ klasöründeki her ses dosyası bir şarkıdır.
// Şifre sifre.php içindedir:  <?php return 'şifreniz';
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function bitir($kod, $mesaj, $ek = []) {
    http_response_code($kod);
    echo json_encode(['mesaj' => $mesaj] + $ek, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

const UZANTILAR = ['mp3', 'm4a', 'aac', 'wav', 'ogg', 'opus', 'webm'];

function sarkilar() {
    $l = array_filter(@scandir(__DIR__ . '/muzik') ?: [], fn($d) => $d[0] !== '.' && in_array(strtolower(pathinfo($d, PATHINFO_EXTENSION)), UZANTILAR, true));
    return array_values($l);
}
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['muzik'])) {
    echo json_encode(sarkilar(), JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_IGNORE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') bitir(405, 'Geçersiz istek.');
if (!$_POST) bitir(413, 'Dosya sunucunun izin verdiğinden büyük (sınır: ' . ini_get('post_max_size') . ').');

function alan($ad) {
    return isset($_POST[$ad]) && is_string($_POST[$ad]) ? trim($_POST[$ad]) : '';
}

$sifre = is_file(__DIR__ . '/sifre.php') ? include __DIR__ . '/sifre.php' : '';
if (!is_string($sifre) || $sifre === '') bitir(500, 'sifre.php dosyası sunucuda yok.');
// Mağaza cihazı şifreyi saklamaz; yalnızca yoklamaya yarayan, şifreden türetilmiş jetonu saklar.
$jeton = hash_hmac('sha256', 'magaza-cihazi', $sifre);
$yetki = alan('islem') === 'yokla' ? hash_equals($jeton, alan('jeton')) : hash_equals($sifre, alan('sifre'));
if (!$yetki) {
    sleep(1);
    bitir(403, 'Şifre yanlış.');
}

// Aynı anda gelen iki istek birbirinin kaydını ezmesin.
$kilit = @fopen(__DIR__ . '/sesler/.kilit', 'c');
if (!$kilit || !flock($kilit, LOCK_EX)) bitir(500, 'sesler klasörüne yazılamıyor. Klasör iznini kontrol edin.');

// --- Uzaktan yönetim: kumanda komut bırakır, mağaza cihazı birkaç saniyede bir alır ---
// Dosya .php uzantılı ve exit ile başlar; tarayıcıdan okunamaz.
const UZAK = __DIR__ . '/uzak.php', UZAK_BAS = "<?php exit; ?>\n";
function uzakOku() {
    $u = json_decode(substr((string) @file_get_contents(UZAK), strlen(UZAK_BAS)), true);
    return is_array($u) ? $u : ['cihaz' => '', 'no' => 0, 'komutlar' => [], 'durum' => null, 'gorulme' => 0];
}
function uzakYaz($u) {
    $v = UZAK_BAS . json_encode($u, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    if (@file_put_contents(UZAK . '.tmp', $v) !== strlen($v) || !@rename(UZAK . '.tmp', UZAK)) bitir(500, 'Kaydedilemedi. anons klasörünün iznini kontrol edin.');
}
if (alan('islem') === 'cihaz-ac') {
    // Son açılan cihaz geçerlidir; böylece iki cihaz aynı anonsu birlikte çalmaz.
    $u = uzakOku();
    $u['cihaz'] = bin2hex(random_bytes(8));
    $u['durum'] = null;
    uzakYaz($u);
    bitir(200, 'Bu cihaz artık uzaktan yönetiliyor.', ['jeton' => $jeton, 'cihaz' => $u['cihaz']]);
}
if (alan('islem') === 'yokla') {
    $u = uzakOku();
    if ($u['cihaz'] === '' || !hash_equals($u['cihaz'], alan('cihaz'))) bitir(409, 'Uzaktan yönetim başka bir cihazda açıldı.');
    $durum = strlen(alan('durum')) < 20000 ? json_decode(alan('durum'), true) : null;
    $u['durum'] = is_array($durum) ? $durum : null;
    $u['gorulme'] = time();
    uzakYaz($u);
    // son boşsa sayfa yeni açılmıştır, eski komutlar uygulanmaz. Bir dakikadan eski komut da geç çalınmaz.
    $son = alan('son');
    $yeni = $son === '' ? [] : array_values(array_filter($u['komutlar'], fn($k) => $k['no'] > (int) $son && $k['zaman'] > time() - 60));
    clearstatcache();
    $surum = @filemtime(__DIR__ . '/anonslar.json') . '-' . @filemtime(__DIR__ . '/muzik');
    bitir(200, '', ['no' => $u['no'], 'komutlar' => $yeni, 'surum' => $surum]);
}
if (alan('islem') === 'durum') {
    $u = uzakOku();
    bitir(200, '', ['durum' => $u['durum'], 'once' => $u['gorulme'] ? time() - $u['gorulme'] : null]);
}
if (alan('islem') === 'komut') {
    if (!in_array(alan('tur'), ['cal', 'durdur', 'tekrar-kapat', 'radyo-ac', 'radyo-kapat', 'gec', 'ayar'], true)) bitir(400, 'Geçersiz komut.');
    $u = uzakOku();
    if ($u['gorulme'] < time() - 20) bitir(409, 'Mağaza cihazı bağlı değil, komut gönderilmedi.');
    $u['komutlar'][] = ['no' => ++$u['no'], 'zaman' => time(), 'tur' => alan('tur'), 'id' => substr(alan('id'), 0, 200), 'deger' => substr(alan('deger'), 0, 20)];
    $u['komutlar'] = array_slice($u['komutlar'], -20);
    uzakYaz($u);
    bitir(200, 'Gönderildi', ['no' => $u['no']]);
}

$listeYolu = __DIR__ . '/anonslar.json';
$liste = json_decode((string) @file_get_contents($listeYolu), true);
if (!is_array($liste)) bitir(500, 'anonslar.json okunamadı.');

function kaydet($liste) {
    global $listeYolu;
    $json = json_encode(array_values($liste), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    $gecici = $listeYolu . '.tmp';
    return $json !== false && @file_put_contents($gecici, $json) === strlen($json) && @rename($gecici, $listeYolu);
}

if (alan('islem') === 'sil') {
    foreach ($liste as $i => $a) {
        if ($a['id'] !== alan('id')) continue;
        unset($liste[$i]);
        if (!kaydet($liste)) bitir(500, 'Liste kaydedilemedi. Klasör iznini kontrol edin.');
        @unlink(__DIR__ . '/sesler/' . basename($a['dosya']));
        bitir(200, 'Silindi: ' . $a['ad']);
    }
    bitir(404, 'Anons bulunamadı.');
}
if (alan('islem') === 'muzik-sil') {
    $dosya = alan('dosya');
    if (!in_array($dosya, sarkilar(), true)) bitir(404, 'Şarkı bulunamadı.');
    if (!@unlink(__DIR__ . '/muzik/' . $dosya)) bitir(500, 'Şarkı silinemedi. muzik klasörünün iznini kontrol edin.');
    bitir(200, 'Silindi: ' . pathinfo($dosya, PATHINFO_FILENAME));
}

// Yüklenen dosyayı denetler, uzantısını döner.
function sesDosyasi() {
    $d = $_FILES['ses'] ?? null;
    if (!$d || !is_int($d['error'])) bitir(400, 'Ses dosyası seçin.');
    if ($d['error'] === UPLOAD_ERR_INI_SIZE) bitir(413, 'Dosya sunucunun izin verdiğinden büyük (sınır: ' . ini_get('upload_max_filesize') . ').');
    if ($d['error'] !== UPLOAD_ERR_OK) bitir(400, 'Ses dosyası yüklenemedi.');
    $uzanti = strtolower(pathinfo($d['name'], PATHINFO_EXTENSION));
    if (!in_array($uzanti, UZANTILAR, true)) bitir(400, 'Yalnızca ses dosyası yüklenebilir (mp3, m4a, wav, ogg).');
    if (function_exists('mime_content_type')) {
        $tur = (string) mime_content_type($d['tmp_name']);
        if (!preg_match('#^(audio/|video/(mp4|webm|ogg|3gpp)|application/(ogg|octet-stream))#', $tur)) bitir(400, 'Bu dosya bir ses kaydı değil.');
    }
    return $uzanti;
}

if (alan('islem') === 'muzik-ekle') {
    $uzanti = sesDosyasi();
    $ad = pathinfo($_FILES['ses']['name'], PATHINFO_FILENAME);
    $ad = trim(preg_replace('/([^\p{L}\p{N}()&\' -]|\s)+/u', ' ', $ad) ?? '');
    $ad = preg_match('/^.{1,80}/u', $ad, $m) ? trim($m[0]) : 'şarkı';
    if (!is_dir(__DIR__ . '/muzik')) @mkdir(__DIR__ . '/muzik', 0755);
    $dosya = "$ad.$uzanti";
    for ($n = 2; file_exists(__DIR__ . '/muzik/' . $dosya); $n++) $dosya = "$ad ($n).$uzanti";
    if (!@move_uploaded_file($_FILES['ses']['tmp_name'], __DIR__ . '/muzik/' . $dosya)) bitir(500, 'Şarkı kaydedilemedi. muzik klasörünün iznini kontrol edin.');
    @chmod(__DIR__ . '/muzik/' . $dosya, 0644);
    bitir(200, "Eklendi: $ad");
}
if (alan('islem') !== 'ekle') bitir(400, 'Geçersiz istek.');

$ad = alan('ad');
if (!preg_match('/^[^\p{C}]{1,60}$/u', $ad)) bitir(400, 'Anons adı 1-60 karakter olmalı.');
$uzanti = sesDosyasi();

$kok = strtolower(strtr($ad, ['ç'=>'c','Ç'=>'c','ğ'=>'g','Ğ'=>'g','ı'=>'i','İ'=>'i','ö'=>'o','Ö'=>'o','ş'=>'s','Ş'=>'s','ü'=>'u','Ü'=>'u']));
$kok = trim(preg_replace('/[^a-z0-9]+/', '-', $kok), '-') ?: 'anons';
$id = $kok . '-' . bin2hex(random_bytes(3));
$dosya = "sesler/$id.$uzanti";
if (!@move_uploaded_file($_FILES['ses']['tmp_name'], __DIR__ . '/' . $dosya)) bitir(500, 'Ses kaydedilemedi. sesler klasörünün iznini kontrol edin.');
@chmod(__DIR__ . '/' . $dosya, 0644);
$liste[] = ['id' => $id, 'ad' => $ad, 'dosya' => $dosya];
if (!kaydet($liste)) {
    @unlink(__DIR__ . '/' . $dosya);
    bitir(500, 'Liste kaydedilemedi. Klasör iznini kontrol edin.');
}
bitir(200, 'Eklendi: ' . $ad);
