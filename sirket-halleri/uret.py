#!/usr/bin/env python3
"""Bölüm üretir: python3 uret.py bolumler/01.json [--sadece-ses]"""
import base64, hashlib, json, os, pathlib, re, subprocess, sys, urllib.request, wave
import numpy as np
from concurrent.futures import ThreadPoolExecutor
K = pathlib.Path(__file__).parent; SR = 48000; FPS = 25
SES = {  # sabit sesler: (Google sesi, hız)
    'rifat': ('tr-TR-Chirp3-HD-Orus', 0.95), 'selin': ('tr-TR-Chirp3-HD-Kore', 1.05),
    'burak': ('tr-TR-Chirp3-HD-Puck', 1.1), 'nermin': ('tr-TR-Chirp3-HD-Gacrux', 0.98),
    'hayri': ('tr-TR-Chirp3-HD-Algenib', 0.92)}

def seslendir(kim, metin, tiz=1.):
    ad, hiz = SES[kim]
    f = K / 'cikti/ses' / (hashlib.sha1(f'{ad}|{hiz}|{metin}'.encode()).hexdigest()[:16] + '.wav')
    if not f.exists():
        f.parent.mkdir(parents=True, exist_ok=True)
        h = {'Content-Type': 'application/json'}
        if os.environ.get('GOOGLE_API_KEY'): h['X-Goog-Api-Key'] = os.environ['GOOGLE_API_KEY']
        g = json.dumps({'input': {'text': metin}, 'voice': {'languageCode': 'tr-TR', 'name': ad},
                        'audioConfig': {'audioEncoding': 'LINEAR16', 'sampleRateHertz': SR, 'speakingRate': hiz}}).encode()
        with urllib.request.urlopen(urllib.request.Request('https://texttospeech.googleapis.com/v1/text:synthesize', g, h), timeout=60) as r:
            f.write_bytes(base64.b64decode(json.load(r)['audioContent']))
    with wave.open(str(f)) as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    d = np.where(np.abs(a) > 0.012)[0]
    if not len(d): raise SystemExit(f'Sessiz ses dosyası: {metin}')
    a = a[max(0, d[0] - 1500):d[-1] + 4000]
    ses = a[np.abs(a) > .02]
    if tiz != 1: a = np.interp(np.arange(0, len(a) - 1, tiz), np.arange(len(a)), a)  # panikte incelen ses
    return np.clip(a * 0.13 / np.sqrt(np.mean(ses ** 2)), -.95, .95)

def esle(a, metin, es):
    """Noktalama yerlerindeki doğal boşlukları es saniye uzatır (komedi duraklaması)."""
    n = len(re.findall(r'[.,!?…]+(?=\s)', metin)); h = 480
    q = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a) - h, h)]) < .012; g = []; i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if j - i >= 7 and i > 0 and j < len(q): g.append((j - i, (i + j) // 2 * h))
        i = j + 1
    for _, p in sorted(sorted(g, reverse=True)[:n], key=lambda x: -x[1]): a = np.concatenate([a[:p], np.zeros(int(es * SR)), a[p:]])
    return a

# --- sentezlenmiş efektler ve müzik (telifsiz, hepsi burada üretilir) ---
R = np.random.default_rng(7)
T = lambda s: np.arange(int(s * SR)) / SR
sin = lambda f, t: np.sin(2 * np.pi * f * t)
def alcak(x, k):  # basit alçak geçiren
    return np.convolve(x, np.ones(k) / k, 'same')
def nota(m, s=.5, tur='marimba', g=1.):
    f = 440 * 2 ** ((m - 69) / 12); t = T(s)
    if tur == 'marimba': x = sin(f, t) * np.exp(-t * 7) + .35 * sin(f * 4, t) * np.exp(-t * 22)
    elif tur == 'bas': x = (sin(f, t) + .4 * sin(2 * f, t)) * np.exp(-t * 5)
    else: x = sum(sin(f * n, t) / n for n in (1, 2, 3, 4, 5)) * np.minimum(t * 40, 1) * np.exp(-t * 3) * .6
    return g * x * np.minimum(1, (s - t) * 100)
def ekle(b, x, at, g=1.):
    i = int(at * SR); n = min(len(x), len(b) - i)
    if n > 0 and i >= 0: b[i:i + n] += x[:n] * g
def supur(f0, f1, s): t = T(s); return np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / 2 / s))

def efekt(ad):
    if ad == 'bildirim': b = np.zeros(int(.6 * SR)); ekle(b, nota(88, .4), 0); ekle(b, nota(93, .45), .09); return b * .28
    if ad == 'klavye':
        b = np.zeros(int(.9 * SR))
        for i in range(8): ekle(b, R.normal(size=900) * np.exp(-np.arange(900) / 130), i * .1 + R.random() * .04, .5 + R.random() * .5)
        return alcak(b, 5) * .22
    if ad == 'dusus': t = T(.6); return supur(1300, 380, .6) * .1 * np.minimum(1, (.6 - t) * 20)
    if ad == 'pat': t = T(.25); return (sin(95, t) + alcak(R.normal(size=len(t)), 30) * 2) * np.exp(-t * 22) * .5
    if ad == 'guum': t = T(.9); return (sin(58, t) * 1.2 + alcak(R.normal(size=len(t)), 40) * 3) * np.exp(-t * 7) * .55
    if ad == 'vuus': t = T(.4); return alcak(R.normal(size=len(t)), 14) * np.sin(np.pi * t / .4) ** 2 * .5
    if ad == 'tik': t = T(.08); return sin(1800, t) * np.exp(-t * 70) * .4
    if ad == 'boing': t = T(.6); return np.sin(2 * np.pi * np.cumsum(230 + 90 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 4)) / SR) * np.exp(-t * 5) * .28
    if ad == 'dramatik':
        b = np.zeros(int(1.6 * SR))
        for m in (36, 43, 48, 51, 54): ekle(b, nota(m, 1.6, 'pirinc'), 0, .17)
        return b
    if ad == 'adim': t = T(.12); return (sin(140, t) + alcak(R.normal(size=len(t)), 12)) * np.exp(-t * 45) * .35
    if ad == 'gicirti':
        t = T(1.5); f = 320 + 130 * np.sin(2 * np.pi * .9 * t) + 30 * np.sin(2 * np.pi * 23 * t)
        return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.sin(2 * np.pi * 31 * t) > -.2) * np.sin(np.pi * t / 1.5) * .045
    if ad == 'yazici': t = T(2.2); return (alcak(R.normal(size=len(t)), 8) * .5 + sin(210, t) * .25) * (np.sin(2 * np.pi * 3.2 * t) > -.3) * .16
    if ad == 'telefon':
        b = np.zeros(int(1.6 * SR))
        for k in range(12): ekle(b, nota([81, 85, 88][k % 3], .2), k * .11 + (k // 6) * .2, .28)
        return b
    if ad == 'patlat': t = T(.4); return R.normal(size=len(t)) * np.exp(-t * 26) * .3
    if ad == 'alkis':
        b = np.zeros(int(3.2 * SR)); n = 1100
        for _ in range(420): ekle(b, alcak(R.normal(size=n), 4) * np.exp(-np.arange(n) / 210), R.random() * 2.9, .1 + .16 * R.random())
        return b * np.minimum(1, (3.2 - T(3.2)) * 1.5)[:len(b)] * .8
    if ad == 'cizik': return np.concatenate([supur(400, 2600, .12), supur(2600, 200, .28)]) * R.normal(1, .5, int(.12 * SR) + int(.28 * SR)) * .22
    if ad == 'gicirti2': return efekt('gicirti')[:int(.45 * SR)]
    if ad == 'kapan': t = T(.2); return (sin(170, t) + alcak(R.normal(size=len(t)), 6) * .6) * np.exp(-t * 38) * .55
    if ad == 'kosma':
        b = np.zeros(int(1.1 * SR))
        for i in range(11): ekle(b, nota(84 + (i % 2) * 3, .09), i * .095, .35)
        return b
    if ad == 'kayma': return supur(420, 1500, .75) * .14 * np.minimum(1, (.75 - T(.75)) * 12)
    if ad == 'kayma2': return supur(900, 350, .6) * .12 * np.minimum(1, (.6 - T(.6)) * 12)
    if ad == 'cir':  # cırcır böceği
        t = T(1.2); return sin(4300, t) * (np.sin(2 * np.pi * 34 * t) > 0) * ((t % .6) < .28) * .05
    if ad == 'parilti':
        b = np.zeros(int(1.3 * SR))
        for i, m in enumerate((84, 88, 91, 96, 100, 103)): ekle(b, nota(m, .6), i * .07, .22)
        return b
    if ad == 'supriz':
        b = np.zeros(int(1.2 * SR))
        for m in (60, 64, 67, 72, 76): ekle(b, nota(m, 1.1, 'pirinc'), 0, .17)
        return b
    if ad == 'gok': t = T(2.2); return alcak(alcak(R.normal(size=len(t)), 90), 40) * np.exp(-t * 1.7) * (1 + .6 * np.sin(2 * np.pi * 5 * t)) * 5.5
    if ad == 'tiktak':
        b = np.zeros(int(2 * SR))
        for i in range(7): ekle(b, nota(91 if i % 2 else 86, .08), i * .27, .5)
        return b
    if ad == 'inleme': t = T(1.6); return np.sign(np.sin(2 * np.pi * np.cumsum(190 - 60 * t + 14 * np.sin(2 * np.pi * 5 * t)) / SR)) * np.sin(np.pi * t / 1.6) * .06
    if ad == 'horlama':
        t = T(1.5); return alcak(R.normal(size=len(t)), 26) * (1 + .9 * np.sin(2 * np.pi * 27 * t)) * np.sin(np.pi * t / 1.5) ** 2 * .5
    if ad == 'cakmak':
        b = np.zeros(int(.5 * SR)); ekle(b, R.normal(size=2400) * np.exp(-np.arange(2400) / 500), 0, .2); ekle(b, alcak(R.normal(size=14000), 20) * np.exp(-np.arange(14000) / 5000), .07, .5); return b
    if ad == 'sus': t = T(.6); x = R.normal(size=len(t)); return (x - alcak(x, 5)) * np.sin(np.pi * t / .6) * .14
    raise SystemExit('Bilinmeyen efekt: ' + ad)

def muzik(tur, s):
    b = np.zeros(int(s * SR))
    if tur == 'fon':
        v = 60 / 112 / 2; ak = [(48, (64, 67, 72)), (45, (64, 69, 72)), (50, (65, 69, 74)), (43, (62, 67, 71))]
        ez = [76, None, 79, 76, None, 74, 72, None, 72, None, 76, 72, None, 69, 71, None]
        for i in range(int(s / v) + 1):
            bas, uc = ak[(i // 8) % 4]
            if i % 4 == 0: ekle(b, nota(bas if i % 8 == 0 else bas + 7, .5, 'bas'), i * v, .5)
            if i % 2: ekle(b, sum(nota(m, .16) for m in uc), i * v, .16)
            e = ez[i % 16]
            if e and (i // 16) % 2 == 0: ekle(b, nota(e, .4), i * v, .3)
        g = .085
    elif tur == 'gerilim':
        v = .27
        for i in range(int(s / v) + 1):
            ekle(b, nota([40, 40, 41, 40, 43, 41, 40, 39][i % 8], .4, 'bas'), i * v, .7)
            if i % 4 == 2: ekle(b, nota([76, 75, 77, 76][(i // 4) % 4], .3), i * v, .22)
        g = .13
    elif tur in ('jenerik', 'kutlama'):
        v = 60 / 132 / 2; ez = [72, 72, 76, 79, None, 79, 81, 79, 77, 76, 74, None, 71, 74, 72, None]
        for i in range(int(s / v) + 1):
            if i % 2 == 0: ekle(b, nota([48, 55, 48, 55, 50, 57, 43, 48][(i // 2) % 8], .4, 'bas'), i * v, .6)
            else: ekle(b, R.normal(size=1500) * np.exp(-np.arange(1500) / 260), i * v, .1); ekle(b, nota(64, .12) + nota(67, .12), i * v, .2)
            e = ez[i % 16]
            if e: ekle(b, nota(e, .35, 'pirinc') + nota(e + 12, .35), i * v, .3)
        g = .2 if tur == 'jenerik' else .13
    n = min(len(b), int(.12 * SR)); b[:n // 4] *= np.linspace(0, 1, n // 4); b[-n:] *= np.linspace(1, 0, n)
    return b * g

def srt_t(x): return f'{int(x//3600):02}:{int(x//60%60):02}:{int(x%60):02},{int(x%1*1000):03}'

def main():
    yol = pathlib.Path(sys.argv[1]); B = json.loads(yol.read_text()); no = yol.stem
    cik = K / 'cikti'; cik.mkdir(exist_ok=True)
    t = 0; sahne = 0; sesler = []; srt = []; muz = []
    with ThreadPoolExecutor(6) as h:  # sesleri paralel indir
        list(h.map(lambda b: seslendir(b['say'], b['text']), [b for b in B['beats'] if b.get('say')]))
    for b in B['beats']:
        sahne = b.setdefault('scene', sahne); b['t'] = round(t, 4); b['pre'] = .12
        if b.get('say'):
            a = seslendir(b['say'], b['text'], b.get('tiz', 1))
            if b.get('es'): a = esle(a, b['text'], b['es'])
            for k in b.get('koro', []):
                x = seslendir(k, b['text']); m = max(len(a), len(x)); a = np.pad(a, (0, m - len(a))) * .85 + np.pad(x, (0, m - len(x))) * .7
            sesler.append((t + b['pre'], a * b.get('kisik', 1))); h = SR // FPS
            e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a), h)])
            b['env'] = [round(float(v), 3) for v in np.clip((e - .015) / .17, 0, 1) ** .8]
            sn = len(a) / SR; srt.append((t + b['pre'], t + b['pre'] + sn, b['text'])); b['dur'] = b['pre'] + sn + b.get('ara', .3)
        else: b['dur'] = b['bekle']
        b['dur'] = round(b['dur'] * FPS) / FPS
        if b.get('konfetiBit'): B['konfetiBit'] = b['t']
        if 'muzik' in b: muz.append((t, b['muzik']))
        t += b['dur']
    B.update(sure=round(t, 3), fps=FPS)
    (cik / f'{no}.zaman.json').write_text(json.dumps(B, ensure_ascii=False))
    (cik / f'{no}.srt').write_text('\n'.join(f'{i}\n{srt_t(a)} --> {srt_t(z)}\n{s}\n' for i, (a, z, s) in enumerate(srt, 1)))
    mix = np.zeros(int((t + .1) * SR)); fx = np.zeros(len(mix)); kon = np.zeros(len(mix) // 480 + 2)
    for a, x in sesler: kon[int((a - .06) * 100):int((a + len(x) / SR + .1) * 100)] = 1
    kon = np.convolve(np.pad(kon, 8, 'edge'), np.ones(9) / 9, 'same')[8:-8]; kon = np.interp(np.arange(len(mix)) / 480, np.arange(len(kon)), kon)  # konuşma varken 1
    for i, (a, tur) in enumerate(muz):
        if tur != 'yok': ekle(mix, muzik(tur, (muz[i + 1][0] if i + 1 < len(muz) else t) - a), a)
    for b in B['beats']:
        for ad, at in b.get('efekt', []): ekle(fx, efekt(ad), b['t'] + at, .85)
        if b.get('gecis'): ekle(fx, efekt('vuus'), max(0, b['t'] - .2), .45)
    fx = np.where(kon > .01, np.clip(fx, -.9, .9) * (1 - .78 * kon), fx); mix = mix * (1 - .3 * kon) + fx  # efekt ve müzik konuşmanın altında kalır
    for a, x in sesler: ekle(mix, x, a)
    n = int(1.4 * SR); son = int(t * SR); mix[son:] = 0; mix[son - n:son] *= np.linspace(1, 0, n) ** 1.5  # sonda ani kesilme olmasın
    mix = np.tanh(mix * 1.1) * .9
    with wave.open(str(cik / f'{no}.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    print(f'Süre {t:.1f} sn, {len(sesler)} replik, {sum(len(s[2]) for s in srt)} karakter')
    if '--sadece-ses' in sys.argv: return
    g = ['node', K / 'motor/goruntu.mjs', cik / f'{no}.zaman.json']
    subprocess.run(g + [cik / f'{no}.sessiz.mp4'], check=True)
    if not B.get('dikey'): subprocess.run(g + ['-', '--kapak', cik / f'{no}-kapak.png'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', cik / f'{no}.sessiz.mp4', '-i', cik / f'{no}.wav', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                    '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', cik / f'sirket-halleri-{no}.mp4'], check=True)
    print('Hazır:', cik / f'sirket-halleri-{no}.mp4')
if __name__ == '__main__': main()
