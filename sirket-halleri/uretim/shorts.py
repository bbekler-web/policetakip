#!/usr/bin/env python3
"""Bölümlerden hızlı Shorts kurgusu çıkarır: python3 uretim/shorts.py  ->  bolumler/NN-short-ad.json
Kural: ilk söz ilk yarım saniyede, tek espri, 15-25 sn, son ekran 1,6 sn."""
import json, pathlib, copy
K = pathlib.Path(__file__).resolve().parent.parent / 'bolumler'
def kur(no, ad, baslik, soru, cagri, kadro, secim, tam=False):
    D = json.loads((K / f'{no}.json').read_text()); B = D['beats']; out = []; son = -1
    for anahtar, ek in secim:
        i = next(i for i, b in enumerate(B) if i > son and (b.get('text') == anahtar if isinstance(anahtar, str) else i == son + anahtar))
        b = copy.deepcopy(B[i])
        if not out:  # sahnenin o ana kadarki durumunu ilk ana topla
            st = {}; oda = {}
            for x in B[:i + 1]:
                for k, v in x.get('set', {}).items(): st[k] = {**{a: c for a, c in st.get(k, {}).items() if a not in ('snap', 'at', 'v', 'kay', 'yon', 'hiz')}, **v}
                oda.update(x.get('oda', {}))
            oda.update(ek.get('odaEk', {})); b['set'] = {k: {**v, 'snap': True} for k, v in st.items() if v.get('on')}; b['oda'] = oda
            b['set'] = {k: {a: c for a, c in v.items() if a != 'at'} for k, v in b['set'].items()}
        b.pop('gecis', None); b.pop('isim', None); b.pop('scene', None)
        for k, v in ek.items():
            if k == 'set':
                for q, w in v.items(): b.setdefault('set', {}).setdefault(q, {}).update(w)
            elif k == 'odaEk': pass
            elif v is None: b.pop(k, None)
            else: b[k] = v
        ara = b.pop('araya', None); out.append(b); son = i
        if ara: out.append(ara)
    out[0].setdefault('muzik', 'fon')
    out.append({'card': 'son', 'bekle': 1.6, 'muzik': 'yok', 'efekt': [['supriz', 0], ['vuus', 0]]})
    J = {'no': int(no), 'dikey': True, 'hizli': True, 'baslik': baslik, 'soru': soru, 'cagri': cagri, 'sonKadro': kadro, 'sonraki': '', 'beats': out}
    if tam: J['tam'] = True  # tam ekran düzen: bant yok, kamera yüze dalar
    if D.get('mekan'): J['mekan'] = D['mekan']
    (K / f'{no}-short-{ad}.json').write_text(json.dumps(J, ensure_ascii=False, indent=1))
c = lambda x, y, z: {'x': x, 'y': y, 'z': z}
kur('01', 'helva', ['PATRON 40 DAKİKADIR YAZIYOR', 'ÇAYCI HAZIRLIKLI'], 'PATRON|NE YAZDI?', 'CEVABI 1. BÖLÜMDE', [['hayri', 'kahkaha'], ['burak', 'panik']], [
    ('Kırk dakikadır ne yazıyor bu adam?', dict(cam='burak@1.9', ara=.15, muzik='fon')),
    ("Tek parmakla yazıyor. Daha sayın'dadır.", dict(cam='selin@1.8', ara=.2)),
    (2, dict(bekle=.95, cam=c(1230, 560, 1.1), set=dict(hayri=dict(on=True, x=1400, v=520, layer='front', poz='memnun', ek=['helva'])))),
    ('Helva yaptım.', dict(cam='hayri@1.6', ara=.75, muzik='yok')),
    ('Abi ben ölmedim!', dict(ara=.2, shake=6)),
    ('Soğuyunca yeriz.', dict(cam='hayri@1.7', ara=1.0))])
kur('01', 'nokta', ['PATRON', '"TAMAM." YAZDI'], 'BURAK|KOVULDU MU?', 'CEVABI 1. BÖLÜMDE', [['rifat', 'gozluk'], ['burak', 'panik']], [
    ('Oh! Tamam demiş!', dict(cam='burak@1.75', dal=.78, ara=.1, efekt=[['vuus', 0]], set=dict(nermin=dict(x=1235)), araya=dict(bekle=1.3, insert='sohbet', efekt=[['bildirim', .1], ['dramatik', .35]], mesajlar=[
        dict(k='Burak', s=['Patron zam sözünü yine', 'unuttu şimdi buraya'], gizli=True), dict(k='Rıfat Bey', s=['Tamam.'], buyuk=120, at=.1)]))),
    ('Sonuna nokta koymuş.', dict(ara=.25, cam='selin@1.5')),
    (1, dict(cam='burak@1.35', bekle=1.5)),
    ("Kemal'e de nokta koymuştu.", dict(ara=.4, cam='nermin@1.5')),
    (1, dict(cam='burak+nermin', bekle=.9)),
    (1, dict(bekle=2.6))], tam=True)
kur('02', 'imdat', ['5 DAKİKALIK TOPLANTI', '9. SAATİNDE!'], 'BU TOPLANTIYI|KİM İSTEDİ?', 'HER SALI YENİ BÖLÜM', [['selin', 'parmak'], ['burak', 'panik']], [
    ('İmdat! Kimse yok mu!', dict(odaEk=dict(karanlik=.42), cam='burak@1.7', dal=.78, ara=.15, efekt=[['guum', .18], ['guum', .8]], shake=5, muzik='gerilim')),
    ('Kişi başı yarım kurabiye kaldı.', dict(cam=c(1120, 560, 1.3), altY=1250, ara=.2)),
    ('Dokuz saat oldu.', dict(cam='rifat@1.45', ara=.2)),
    ('Bu beş dakikalık toplantıydı!', dict(cam='burak@1.7', ara=.15)),
    ('Evet Burak. Beş dakikalıktı.', dict(cam='selin@1.55', ara=1.0))], tam=True)
kur('02', 'grafik', ['PATRONA SATIŞLARI', 'ANLATIRKEN...'], 'BU TOPLANTI|9 SAAT SÜRDÜ', 'DEVAMI 2. BÖLÜMDE', [['rifat', 'gozluk'], ['burak', 'panik']], [
    ('Satış efendim! Satışlar uçuyor!', dict(cam='burak@1.5', dal=.8, altY=465, ara=.25, muzik='fon', efekt=[['vuus', 0]], simit=[[0, 725, 772, 'masa', .72]])),
    ('Grafik ters.', dict(cam='selin@1.6', ara=.25)),
    (1, dict(cam='burak@1.5', bekle=1.7)),
    ('Ters kalsın.', dict(cam='rifat@1.6', ara=1.0))], tam=True)
# yayındaki iki Shorts'un tam ekran hali (Instagram / TikTok için)
_mesaj = [dict(k='Nermin Hanım', s=['Günaydın mesai arkadaşlarım']), dict(k='Burak', s=['Patron zam sözünü yine', 'unuttu şimdi buraya'], gizli=True)]
kur('01', 'grup-tam', ['PATRONU ÇEKİŞTİRDİ', 'YANLIŞ GRUPTA!'], 'PATRON|NE YAZDI?', 'CEVABI 1. BÖLÜMDE', [['rifat', 'gozluk'], ['burak', 'panik']], [
    ('Burak, patron hakkında yazdığı şeyi şirket grubuna attı.', dict(cam2=None, cam='burak@1.75', dal=.78, ara=.1, muzik='gerilim', efekt=[['vuus', 0]],
        set=dict(burak=dict(on=True, x=960, poz='sok', ek=['ter'], look='cam')),
        araya=dict(bekle=1.7, insert='sohbet', yazan='Rıfat Bey', serit='RIFAT BEY YAZIYOR', titret=True, efekt=[['dramatik', .15], ['klavye', .5]], mesajlar=_mesaj))),
    ('Sakin! O iş bende. Sildim.', dict(cam='burak@1.6', ara=.15)),
    ('Herkesten sil mi dedin, benden sil mi?', dict(cam='selin@1.5', ara=.15, araya=dict(bekle=1.6, insert='sohbet', sil=True, efekt=[['tik', .75]], mesajlar=_mesaj))),
    ('Benden.', dict(cam='burak@2.1', ara=.5, muzik='yok', set=dict(burak=dict(poz='saskin', look='cam', kucuk=.6)))),
    ('Tebrikler. Mesajı göremeyen tek kişi sensin.', dict(cam='selin@1.5', ara=.7))], tam=True)
kur('01', 'helva-tam', ['PATRON 40 DAKİKADIR', 'YAZIYOR...'], 'PATRON|NE YAZDI?', 'CEVABI 1. BÖLÜMDE', [['hayri', 'kahkaha'], ['burak', 'panik']], [
    ('Kırk dakikadır ne yazıyor bu adam?', dict(cam='burak@1.75', dal=.78, ara=.15, muzik='fon', efekt=[['vuus', 0]])),
    ("Tek parmakla yazıyor. Daha sayın'dadır.", dict(cam='selin@1.5', ara=.2)),
    (2, dict(bekle=.95, cam=c(1300, 540, 1), set=dict(hayri=dict(on=True, x=1400, v=520, layer='front', poz='memnun', ek=['helva'])))),
    ('Helva yaptım.', dict(cam='hayri@1.25', ara=.75, muzik='yok')),
    ('Abi ben ölmedim!', dict(cam='burak@1.9', ara=.2, shake=6)),
    ('Soğuyunca yeriz.', dict(cam='hayri@1.35', ara=1.0))], tam=True)
# Instagram hali: aynı video, son ekranda takip çağrısı
def instagram(ad):
    J = json.loads((K / f'{ad}.json').read_text()); J['cagri'] = 'TAKİP ET, DEVAMI VAR!'
    (K / f'{ad}-ig.json').write_text(json.dumps(J, ensure_ascii=False, indent=1))
instagram('01-short-nokta')
instagram('02-short-imdat'); instagram('02-short-grafik')
