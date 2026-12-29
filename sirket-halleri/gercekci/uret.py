#!/usr/bin/env python3
"""Gerçekçi video üretir. DİKKAT: her çalıştırma ÜCRETLİDİR (720p: saniyesi yaklaşık 0,07 $).
Kullanım: python3 gercekci/uret.py gercekci/deneme-01.txt --sure 10 --onay
Anahtar koda yazılmaz; ortamın ağ gizli anahtarı isteğe kendiliğinden eklenir."""
import argparse, base64, json, pathlib, subprocess, sys
a = argparse.ArgumentParser(); a.add_argument('metin'); a.add_argument('--sure', type=int, default=10)
a.add_argument('--resim', nargs='*', default=[]); a.add_argument('--onay', action='store_true'); a = a.parse_args()
if not 3 <= a.sure <= 15: sys.exit('Süre 3-15 saniye olmalı')
m = pathlib.Path(a.metin); cik = pathlib.Path(__file__).parent.parent / 'cikti'; cik.mkdir(exist_ok=True)
hedef = next(p for i in range(1, 99) if not (p := cik / f'{m.stem}-{i}.mp4').exists())
giris = [{'type': 'image', 'mime_type': 'image/png', 'data': base64.b64encode(pathlib.Path(r).read_bytes()).decode()} for r in a.resim]
istek = {'model': 'gemini-omni-1.2-flash', 'input': giris + [{'type': 'text', 'text': m.read_text()}],
         'response_format': {'type': 'video', 'duration': f'{a.sure}s', 'aspect_ratio': '9:16'}}
print(f'{a.sure} sn, yaklaşık {a.sure * .07:.2f} $ -> {hedef.name}')
if not a.onay: sys.exit('Üretilmedi: ücretli istek için --onay ekleyin')
r = subprocess.run(['curl', '-sS', '-m', '580', '-H', 'Content-Type: application/json', '-H', 'X-Goog-Api-Key: ag-gizli-anahtari',
                    '--data-binary', '@-', 'https://generativelanguage.googleapis.com/v1beta/interactions'], input=json.dumps(istek).encode(), capture_output=True)
if r.returncode: sys.exit(r.stderr.decode())
hedef.with_suffix('.json').write_bytes(r.stdout)  # ücreti ödenen yanıt kaybolmasın
d = json.loads(r.stdout); v = [c for s in d.get('steps', []) for c in s.get('content', []) if c.get('type') == 'video' and c.get('data')]
if not v: sys.exit('Video gelmedi: ' + json.dumps(d, ensure_ascii=False)[:1500])
hedef.write_bytes(base64.b64decode(v[0]['data'])); print('Hazır:', hedef, '| kimlik:', d.get('id'))
