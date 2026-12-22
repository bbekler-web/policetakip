# python3 yayin/altyazi.py [bölüm no] : cikti/NO.srt zamanlarını çeviri satırlarıyla birleştirir (1. bölüm aşağıda, diğerleri NO-ceviri.json)
import re,pathlib,json,sys
kok=pathlib.Path(__file__).resolve().parent; NO=sys.argv[1] if len(sys.argv)>1 else '01'
sn=lambda s:(lambda h,m,x:int(h)*3600+int(m)*60+float(x.replace(',','.')))(*s.split(':'))
def st(x): m=round(x*1000); return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'
B=[b.split('\n',2) for b in re.split(r'\n\s*\n',(kok.parent/f'cikti/{NO}.srt').read_text().strip())]
Z=[tuple(map(sn,b[1].split(' --> '))) for b in B]; TR=[b[2].strip() for b in B]
V=json.loads((kok.parent/f'cikti/{NO}.zaman.json').read_text()); bul=lambda k:next(b['t'] for b in V['beats'] if k in json.dumps(b,ensure_ascii=False))
if NO=='01': c,q,o,e=bul('Hayırlı Cumalar'),bul('40 DAKİKA'),bul('Tamam.'),V['beats'][-1]['t']
if NO=='01': EKRAN=[(c+.6,c+2.7),(q,q+1.95),(o+.8,o+2.3),(e+1.7,V['sure']-.8)] # yalnızca ekranda yazan metinler
D={'en':("""Burak wrote something about the boss... and sent it to the company group chat.
And today was the day he'd announce the raises.
Relax! I've got this. I deleted it.
"Delete for everyone" or "Delete for me"?
For me.
Congratulations. You're now the only person who can't see it.
Then let's bury it! Everybody post something!
Nermin, today is Tuesday.
Well, Burak may not live to see Friday, dear.
Forty minutes! What is he typing?
He types with one finger. He's still on "Dear".
I made funeral halva.
I'm not dead yet!
We'll eat it once it's gone cold.
Phew! He said OK!
He put a full stop after it.
He put a full stop after Kemal, too.
Mr. Rıfat, it was me! I wrote it!
I broke the printer, too!
And I wasn't sick last week, I was at the beach!
Burak, we're talking about the message!
I know, but if we're going down, we're all going down!
Selin knew about it! And Nermin wrote "grumpy" in your file!
No cookies for you.
What message, son?
I've been looking for my glasses for forty minutes.
They're on your head, sir.
"The boss forgot about the raises again. He's got the memory of a goldfish."
BURAK!
Hello? No, wrong number.
Why was I shouting?
You were announcing my raise, sir.
Right! Consider it done!
So the message was true.
"Nermin, base Burak's raise on his very first salary. He won't notice the difference."
My first salary... how much was it?
Stay calm. I deleted it.
For everyone, or for you?
For me.
The halva is still warm.""",["[Nermin: \"Have a blessed Friday\"]","[40 MINUTES LATER – Mr. Rıfat is still typing]","[Mr. Rıfat: \"OK.\"]","[What was the last promise your boss forgot? Tell us in the comments!]"]),
'de':("""Burak hat was über den Chef geschrieben ... in die Firmengruppe.
Und ausgerechnet heute sollten die Gehaltserhöhungen verkündet werden.
Ganz ruhig! Ich hab das im Griff. Ist gelöscht.
„Für alle löschen“ oder „Für mich löschen“?
Für mich.
Glückwunsch. Jetzt bist du der Einzige, der es nicht sieht.
Dann schieben wir die Nachricht nach oben! Schreibt alle was!
Nermin, heute ist Dienstag.
Na ja, den Freitag erlebt Burak vielleicht nicht mehr.
Vierzig Minuten! Was tippt der da?
Er tippt mit einem Finger. Er ist noch bei „Sehr geehrte“.
Ich hab Helva für die Trauerfeier gemacht.
Ich bin doch gar nicht tot!
Wir essen es, wenn es kalt ist.
Puh! Er hat Okay geschrieben!
Mit Punkt am Ende.
Bei Kemal hat er auch einen Punkt gemacht.
Rıfat Bey, ich hab's geschrieben!
Der Drucker? Auch ich!
Und ich war nicht krank, ich war am Strand!
Burak, es geht um die Nachricht!
Ich weiß, aber wenn wir untergehen, dann alle zusammen!
Selin wusste es auch! Und Nermin hat „mürrisch“ in Ihre Akte geschrieben!
Für dich gibt's keine Kekse.
Welche Nachricht denn, mein Junge?
Ich suche seit vierzig Minuten meine Brille.
Die ist auf Ihrem Kopf, Chef.
„Der Chef hat die Gehaltserhöhung wieder vergessen. Vergesslich wie ein Goldfisch.“
BURAK!
Hallo? Nein, falsch verbunden.
Warum hab ich gerade geschrien?
Es ging um meine Gehaltserhöhung.
Stimmt! Ist genehmigt!
Die Nachricht hat also gestimmt.
„Nermin, berechnen Sie Buraks Erhöhung von seinem allerersten Gehalt. Er merkt den Unterschied nicht.“
Mein erstes Gehalt ... wie viel war das?
Ganz ruhig. Ich hab's gelöscht.
Für alle oder nur für Sie?
Für mich.
Das Helva ist noch warm.""",["[Nermin: „Einen gesegneten Freitag“]","[40 MINUTEN SPÄTER – Rıfat Bey tippt immer noch]","[Rıfat Bey: „Okay.“]","[Welches Versprechen hat euer Chef zuletzt vergessen? Schreibt es in die Kommentare!]"]),
'es':("""Burak escribió algo sobre el jefe... en el grupo de la empresa.
Y justo hoy iba a anunciar los aumentos.
¡Tranquilos! Yo me encargo. Lo borré.
¿"Eliminar para todos" o "Eliminar para mí"?
Para mí.
Felicidades. Ahora eres el único que no puede verlo.
¡Pues hay que taparlo! ¡Que todos escriban algo!
Nermin, hoy es martes.
Es que Burak quizá no llegue al viernes, querida.
¡Cuarenta minutos! ¿Qué escribe?
Escribe con un dedo. Todavía va por "Estimados".
Hice helva para el funeral.
¡Pero si no estoy muerto!
La comemos cuando se enfríe.
¡Uf! ¡Dijo que vale!
Le puso punto final.
A Kemal también le puso punto final.
¡Señor Rıfat, fui yo! ¡Yo lo escribí!
¡También rompí la impresora!
¡Y no estaba enfermo, estaba en la playa!
¡Burak, hablamos del mensaje!
Ya lo sé, pero si caemos, ¡caemos todos!
¡Selin también lo sabía! ¡Y Nermin puso "gruñón" en su expediente!
Para ti no hay galletas.
¿Qué mensaje, hijo?
Llevo cuarenta minutos buscando mis gafas.
Las tiene en la cabeza, señor.
"El jefe volvió a olvidar lo del aumento. Tiene memoria de pez."
¡BURAK!
¿Diga? No, número equivocado.
¿Por qué estaba gritando?
Estaba anunciando mi aumento, señor.
¡Cierto! ¡Concedido!
Entonces el mensaje era verdad.
"Nermin, calcule el aumento de Burak sobre su primer sueldo. No notará la diferencia."
Mi primer sueldo... ¿cuánto era?
Tranquilos. Lo borré.
¿Para todos o solo para usted?
Para mí.
La helva sigue caliente.""",["[Nermin: \"Feliz y bendecido viernes\"]","[40 MINUTOS DESPUÉS – El señor Rıfat sigue escribiendo]","[Señor Rıfat: \"Vale.\"]","[¿Cuál fue la última promesa que olvidó tu jefe? ¡Cuéntalo en los comentarios!]"]),
'tr':('\n'.join(TR),[])}
if NO!='01':
    C=json.loads((kok/f'{NO}-ceviri.json').read_text()); EKRAN=[(bul(k)+a,bul(k)+a+s) for k,a,s in C['ekran']]
    D={d:('\n'.join(C[d]['s']),C[d]['ek']) for d in ('en','de','es')}|{'tr':D['tr']}
for d,(m,ek) in D.items():
    s=m.split('\n'); assert len(s)==len(Z),(d,len(s))
    L=sorted([(a,z,x) for (a,z),x in zip(Z,s)]+[(a,z,x) for (a,z),x in zip(EKRAN,ek)]); o=[]
    for i,(a,z,x) in enumerate(L):
        son=L[i+1][0]-.05 if i+1<len(L) else V['sure']; z=min(max(z,a+max(1.0,len(x)/17)),son); assert z>a
        if len(x)>42: # iki dengeli satır
            j=min((k for k,c in enumerate(x) if c==' '),key=lambda k:abs(k-len(x)/2)); x=x[:j]+'\n'+x[j+1:]
        if len(x)/(z-a)>23: print(d,'hızlı',round(len(x)/(z-a)),x.replace('\n',' '))
        o.append(f'{i+1}\n{st(a)} --> {st(z)}\n{x}\n')
    (kok/f'{NO}-{d}.srt').write_text('\n'.join(o)); print(d,len(L))
