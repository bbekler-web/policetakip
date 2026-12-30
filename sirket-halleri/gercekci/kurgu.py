#!/usr/bin/env python3
"""Gerçekçi videoyu Shorts'a çevirir: kesme, bant, altyazı, kapanış. Ücretsizdir, tekrar çalıştırılabilir.
Kullanım: python3 gercekci/kurgu.py gercekci/part-01.kurgu.json"""
import json, pathlib, subprocess, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).parent.parent))
kok = pathlib.Path(__file__).parent.parent; K = json.load(open(sys.argv[1])); g = pathlib.Path(tempfile.mkdtemp())
def calis(*a): subprocess.run([str(x) for x in a], check=True)
FF = ['ffmpeg', '-v', 'error', '-y']
# yazı katmanları
yazi = [('bant', K['bant'], K.get('son'))] + [(f'a{i}', a[2], None) for i, a in enumerate(K['altyazi'])]
html = {'bant': f"<div class=b>{K['bant']}</div>", 'son': f"<div class=s>{K['son']}</div>"} | {f'a{i}': f"<div class=a>{a[2]}</div>" for i, a in enumerate(K['altyazi'])}
css = """*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;font-family:Inter;text-align:center;color:#fff}
div{position:absolute;left:0;right:0}.b{top:150px;left:90px;right:90px;padding:20px;background:#142b3ce0;font-weight:800;font-size:54px;letter-spacing:1px;border-radius:12px}
.a{top:1290px;padding:0 90px;font-weight:900;font-size:74px;line-height:1.12;-webkit-text-stroke:18px #111;paint-order:stroke fill}
.s{top:1270px;left:140px;right:140px;padding:26px;background:#d8232f;border:6px solid #111;border-radius:26px;font-weight:900;font-size:60px}"""
(g / 'k.mjs').write_text(f"""import {{createRequire}} from 'module';const pw=createRequire('/opt/node22/lib/node_modules/')('playwright');const H={json.dumps(html)};
const b=await pw.chromium.launch(),p=await b.newPage({{viewport:{{width:1080,height:1920}}}});for(const k in H){{await p.setContent(`<style>{css}</style>`+H[k]);await p.screenshot({{path:`{g}/${{k}}.png`,omitBackground:true}})}}await b.close()""")
calis('node', g / 'k.mjs')
# parçalar: [baş, son, hız]
v, n, f = kok / K['video'], len(K['parca']), []
for i, (a, b, h) in enumerate(K['parca']):
    f.append(f'[0:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{h}[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={h},aresample=48000,aformat=channel_layouts=stereo[a{i}]')
sure = sum((b - a) / h for a, b, h in K['parca'])
f.append(''.join(f'[v{i}][a{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=1[v][a]')
f.append(f"[v]tpad=stop_mode=clone:stop_duration={K['bekle']},scale=1080:1920:flags=lanczos,fps=24[t0]")
gir, son = ['-i', v, '-i', g / 'bant.png', '-i', g / 'son.png'], 't0'
f.append(f'[{son}][1:v]overlay[t1]'); f.append(f"[t1][2:v]overlay=enable='gte(t,{sure + .25})'[t2]"); son = 't2'
for i, (a, b, _) in enumerate(K['altyazi']):
    gir += ['-i', g / f'a{i}.png']; f.append(f"[{son}][{i + 3}:v]overlay=enable='between(t,{a},{b})'[y{i}]"); son = f'y{i}'
ses = f"[a]apad=pad_dur={K['bekle']}"
if K.get('dublaj'):
    from uret import seslendir
    import numpy as np, wave
    D = K['dublaj']; x = np.asarray(seslendir(D['kim'], D['metin'])); w = wave.open(str(g / 'd.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000 if D.get('hz') is None else D['hz']); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
    k = len(gir) // 2; gir += ['-i', g / 'd.wav']
    f.append(ses + f",volume=0:enable='gte(t,{D['an'] - .05})'[s0]"); f.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(D['an'] * 1000)}:all=1,volume={D.get('ses', .5)}[s1]"); f.append('[s0][s1]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5[s]')
else: f.append(ses + ',loudnorm=I=-15:TP=-1.5[s]')
hedef = kok / 'cikti' / K['cikti']
calis(*FF, *gir, '-filter_complex', ';'.join(f), '-map', f'[{son}]', '-map', '[s]', '-t', sure + K['bekle'], '-c:v', 'libx264', '-crf', 17, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', 48000, '-movflags', '+faststart', hedef)
print('Hazır:', hedef, f"{sure + K['bekle']:.1f} sn")
