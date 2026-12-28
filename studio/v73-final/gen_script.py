import json,os
L=[("What killed all four engines on this jet?","what *killed | all *four engines | on this *jet?",.6),
("June 1982. A British jumbo flies past Java, at night.","*June 1982 | a British *jumbo | flies past *Java | at *night",.5),
("The weather radar shows nothing ahead.","the weather *radar | shows *nothing | ahead",.55),
("Then the windscreen begins to glow.","then the | *windscreen | begins to *glow",.6),
("One engine stops. Then all of them.","*one engine | stops | then *all | of them",.7),
("Captain Eric Moody tells the cabin, we have a small problem.","captain | *Eric Moody | tells the cabin | we have a | *small problem",.6),
("The jumbo is now a glider, sinking toward the sea.","the jumbo | is now a *glider | sinking toward | the *sea",1.0),
("They had flown into the ash of a volcano.","they had flown | into the *ash | of a *volcano",.65),
("Inside the hot engines, the ash melted, and choked them.","inside the | *hot engines | the ash *melted | and *choked them",.6),
("But falling saved them. The engines cooled, and the glassy ash cracked away.","but *falling | *saved them | the engines | *cooled | and the *glassy ash | cracked *away",.7),
("At about four thousand metres, they roared back.","at about | *four thousand | metres | they *roared back",.6),
("They landed almost blind. Everyone lived.","they landed | almost *blind | *everyone lived",.9),
("The radar was working. So why did it see nothing?","the radar | was *working | so *why | did it see | *nothing?",.4)]
S={"title":"What Killed All Four Engines on This Jet? #shorts","voice":"af_heart","speed":.85,"lead":.12,"outro":.8,"music":"gen:dust","music_seed":73519,"music_db":-25,"music_drop":[],
"lines":[{"text":a,"caps":b,"gap":g} for a,b,g in L]}
if os.path.exists('data/lines.json'):
    l=json.load(open('data/lines.json')); l=l['lines'] if isinstance(l,dict) else l
    if len(l)==len(L): S["music_drop"]=[[round(l[i]['end']+.05,2),round(l[i+1]['start']-.05,2)] for i in (6,11)]
json.dump(S,open('script.json','w'),indent=1,ensure_ascii=False); print(sum(len(a.split()) for a,_,_ in L),'words')
