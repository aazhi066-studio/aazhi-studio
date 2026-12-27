import json,os
L=[("What made the whole Earth hum for nine days?","what made | the *whole Earth | hum for | *nine days?",.6),
("September 2023. Sensors around the world catch one slow pulse.","*September 2023 | *sensors around | the world | catch one | *slow pulse",.5),
("Every ninety-two seconds. No normal earthquake does that.","every | *ninety-two seconds | no normal | *earthquake | does that",.55),
("The trail leads to a narrow fjord in Greenland.","the *trail leads | to a | *narrow fjord | in *Greenland",.5),
("A navy ship goes in. The water looks calm.","a *navy ship | goes in | the water | looks *calm",.6),
("But part of a mountain is gone.","but part | of a *mountain | is *gone",1.0),
("The glacier below it had grown too thin.","the *glacier | below it | had grown | too *thin",.5),
("The fall threw water two hundred metres high.","the *fall | threw water | *two hundred | *metres high",.55),
("The wave was trapped. It rocked, wall to wall, for nine days.","the wave | was *trapped | it *rocked | wall to wall | for *nine days",.55),
("Soon, it was too small to see. But the Earth still felt it.","soon it was | too *small to see | but the *Earth | still *felt it",.95),
("One fjord rang the planet like a bell.","one *fjord | rang the | *planet | like a *bell",.8),
("So what is ringing now, that nobody can feel?","so what is | *ringing now | that *nobody | can feel?",.4)]
S={"title":"What Made the Whole Earth Hum for Nine Days? #shorts","voice":"af_heart","speed":.85,"lead":.12,"outro":.7,"music":"gen:tide","music_seed":72419,"music_db":-25,"music_drop":[],
"lines":[{"text":a,"caps":b,"gap":g} for a,b,g in L]}
if os.path.exists('data/lines.json'):
    l=json.load(open('data/lines.json')); l=l['lines'] if isinstance(l,dict) else l
    if len(l)==len(L): S["music_drop"]=[[round(l[i]['end']+.05,2),round(l[i+1]['start']-.05,2)] for i in (5,9)]
json.dump(S,open('script.json','w'),indent=1,ensure_ascii=False); print(sum(len(a.split()) for a,_,_ in L),'words')
