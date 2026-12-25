#!/usr/bin/env python3
"""anonslar.json içindeki metinleri seslendirir (sesler/*.mp3) anonslar.js'i ve
sesleri içinde taşıyan tek dosyalık anons.html'i yazar.

Kullanım: python3 uret.py [id ...]   (id verilmezse yalnızca eksik sesler üretilir)
Gerekenler: ffmpeg ve Google Cloud Text-to-Speech erişimi (gerekirse GOOGLE_API_KEY).
"""
import base64, json, os, subprocess, sys, tempfile, urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parent
SES = "tr-TR-Chirp3-HD-Kore"
# İki notalı "ding dong", kısa boşluk, ardından seviyesi eşitlenmiş konuşma
FILTRE = (
    "aevalsrc='0.35*sin(2*PI*659*t)*exp(-3*t)"
    "+0.35*gte(t,0.45)*sin(2*PI*523*(t-0.45))*exp(-3*(t-0.45))':d=1.7:s=44100[z];"
    "[0]loudnorm=I=-14:TP=-1.5,aresample=44100,aformat=channel_layouts=mono[k];"
    "[z][k]concat=n=2:v=0:a=1[o]"
)


def seslendir(metin, hedef):
    govde = {
        "input": {"text": metin},
        "voice": {"languageCode": "tr-TR", "name": SES},
        "audioConfig": {"audioEncoding": "LINEAR16"},
    }
    basliklar = {"Content-Type": "application/json"}
    if os.environ.get("GOOGLE_API_KEY"):
        basliklar["X-Goog-Api-Key"] = os.environ["GOOGLE_API_KEY"]
    istek = urllib.request.Request(
        "https://texttospeech.googleapis.com/v1/text:synthesize",
        json.dumps(govde).encode(), basliklar)
    with urllib.request.urlopen(istek, timeout=60) as yanit:
        ses = base64.b64decode(json.load(yanit)["audioContent"])
    with tempfile.NamedTemporaryFile(suffix=".wav") as g:
        g.write(ses)
        g.flush()
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", g.name,
                        "-filter_complex", FILTRE, "-map", "[o]", "-b:a", "128k", str(hedef)], check=True)


liste = json.loads((KOK / "anonslar.json").read_text("utf-8"))
for a in liste:
    hedef = KOK / "sesler" / f"{a['id']}.mp3"
    if a["id"] in sys.argv[1:] or (len(sys.argv) == 1 and not hedef.exists()):
        seslendir(a["metin"], hedef)
        print("üretildi:", hedef.name)
    a["sure"] = round(float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(hedef)])))
(KOK / "anonslar.js").write_text(
    "// uret.py tarafından yazılır; anonslar.json'u düzenleyin.\nwindow.ANONSLAR = "
    + json.dumps(liste, ensure_ascii=False, indent=1) + ";\n", "utf-8")

for a in liste:
    ses = (KOK / "sesler" / f"{a['id']}.mp3").read_bytes()
    a["ses"] = "data:audio/mpeg;base64," + base64.b64encode(ses).decode()
sayfa = (KOK / "index.html").read_text("utf-8")
etiket = '<script src="anonslar.js?v=4"></script>'
assert etiket in sayfa
(KOK / "anons.html").write_text(sayfa.replace(
    etiket, "<script>window.ANONSLAR = " + json.dumps(liste, ensure_ascii=False).replace("</", "<\\/") + ";</script>"), "utf-8")
