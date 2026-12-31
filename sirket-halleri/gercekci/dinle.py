"""Videodaki konuşmayı ücretsiz yazıya döker: kelime, saniye ve ses perdesi (kimin konuştuğunu ayırmak için).\nKullanım: python3 gercekci/dinle.py ses.wav (16 kHz mono; gerekli: pip install faster-whisper)"""
import sys,wave,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8')
s,_=m.transcribe(np.frombuffer(wave.open(sys.argv[1]).readframes(10**9),np.int16).astype(np.float32)/32768,language='tr',word_timestamps=True,beam_size=5)
a=np.frombuffer(wave.open(sys.argv[1]).readframes(10**9),np.int16)/32768.
def f0(x):
    r=[]
    for i in range(0,len(x)-800,320):
        y=x[i:i+800];y=y-y.mean()
        if np.sqrt((y**2).mean())<.02: continue
        c=np.correlate(y,y,'full')[799:];k=np.argmax(c[45:220])+45
        if c[k]>.45*c[0]: r.append(16000/k)
    return np.median(r) if r else 0
for g in s:
    for w in g.words: print('%3.0f Hz'%f0(a[int(w.start*16000):int(w.end*16000)+400]),f'{w.start:.2f}-{w.end:.2f} {w.word} ({w.probability:.2f})')
