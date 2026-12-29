import json,os
L=[("How can four men lift a tank?","how can | *four men | lift a *tank?",.6),
("France, 1944. Two cyclists stray past an American guard.","*France 1944 | two *cyclists | stray past an | *American guard",.5),
("They see four soldiers lift a Sherman, and turn it around.","they see | *four soldiers | lift a *Sherman | and *turn it | around",.6),
("The guard, Arthur Shilstone, is hiding a secret.","the guard | *Arthur Shilstone | is hiding | a *secret",.5),
("He tells them, the Americans are very strong.","he tells them | the *Americans | are *very strong",1.0),
("The tank was rubber, full of air.","the tank | was *rubber | full of *air",.65),
("Its job? Make the enemy watch the wrong place.","its *job? | make the *enemy | watch the | *wrong place",.6),
("On the Rhine in 1945, eleven hundred men played thirty thousand.","on the *Rhine | in *1945 | *eleven hundred men | played | *thirty thousand",.6),
("Blow-up tanks. Loudspeakers, with the noise of an army.","*blow-up tanks | *loudspeakers | with the *noise | of an *army",.6),
("Miles away, the real army crossed, and met little resistance.","*miles away | the *real army | *crossed | and met | *little resistance",.8),
("The tanks were fake. The shells fired at them were real.","the tanks | were *fake | the *shells | fired at them | were *real",.8),
("Would you have believed the guard?","would you | have *believed | the *guard?",.4)]
S={"title":"How Can Four Men Lift a Tank? #shorts","voice":"af_heart","speed":.85,"lead":.12,"outro":1.0,"music":"gen:ember","music_seed":74611,"music_db":-25,"music_drop":[],
"lines":[{"text":a,"caps":b,"gap":g} for a,b,g in L]}
if os.path.exists('data/lines.json'):
    l=json.load(open('data/lines.json')); l=l['lines'] if isinstance(l,dict) else l
    if len(l)==len(L): S["music_drop"]=[[round(l[i]['end']+.05,2),round(l[i+1]['start']-.05,2)] for i in (4,10)]
json.dump(S,open('script.json','w'),indent=1,ensure_ascii=False); print(sum(len(a.split()) for a,_,_ in L),'words')
