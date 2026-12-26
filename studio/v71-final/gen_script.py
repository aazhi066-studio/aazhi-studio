import json
L=[("Why is this Himalayan lake full of skeletons?","why is this | *Himalayan lake | full of | *skeletons?",.6),
("India, 1942. A forest ranger climbs almost five thousand metres.","*India, 1942 | a forest *ranger | climbs almost | *five thousand metres",.5),
("When the ice melts, he sees bones. Perhaps hundreds of people.","when the *ice melts | he sees *bones | perhaps *hundreds | of people",.55),
("A local legend says pilgrims angered a god, who sent a hailstorm.","a local *legend says | pilgrims *angered | a *god | who sent | a *hailstorm",.5),
("Then scientists studied the skulls. Some were cracked, from above.","then *scientists | studied the *skulls | some were *cracked | from *above",.55),
("So, case closed?","so | case *closed?",1.0),
("In 2019, they read the DNA.","in *2019 | they read | the *DNA",.5),
("Most were South Asian, from around the year 800.","most were | *South Asian | from around | the year *800",.55),
("But fourteen had roots in the eastern Mediterranean.","but *fourteen | had *roots | in the eastern | *Mediterranean",.55),
("They died a thousand years later.","they died | a *thousand years | *later",.95),
("No known record says who they were, or why they climbed.","no known *record | says *who | they were | or *why | they climbed",.55),
("One storm cannot kill people a thousand years apart.","*one storm | cannot kill | people | a *thousand | years *apart",.8),
("So what kept bringing strangers to this lake?","so what | kept bringing | *strangers | to this *lake?",.4)]
S={"title":"Why Is This Himalayan Lake Full of Skeletons? #shorts","voice":"af_heart","speed":.85,"lead":.12,"outro":.7,"music":"gen:ember","music_seed":71263,"music_db":-25,"music_drop":[],
"lines":[{"text":a,"caps":b,"gap":g} for a,b,g in L]}
import os
if os.path.exists('data/lines.json'):
    l=json.load(open('data/lines.json')); l=l['lines'] if isinstance(l,dict) else l
    S["music_drop"]=[[round(l[5]['end']+.05,2),round(l[6]['start']-.05,2)],[round(l[9]['end']+.05,2),round(l[10]['start']-.05,2)]]
json.dump(S,open('script.json','w'),indent=1,ensure_ascii=False); print(sum(len(a.split()) for a,_,_ in L),'words')
