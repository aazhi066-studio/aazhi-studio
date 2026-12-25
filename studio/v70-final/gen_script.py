import json
L=[("Why did crowds rush to see an empty wall?","why did *crowds | rush to see | an *empty wall?",.6),
("Paris, 1911. The Mona Lisa is stolen from the Louvre.","*Paris, 1911 | the *Mona Lisa | is *stolen | from the Louvre",.5),
("For a whole day, nobody notices.","for a *whole day | *nobody notices",.55),
("Police find one clue. A thumbprint on the glass.","police find | *one clue | a *thumbprint | on the glass",.5),
("They question a worker who helped build her glass case.","they question | a *worker | who helped build | her *glass case",.45),
("Vincenzo Peruggia. He has an alibi, and they believe him.","*Vincenzo Peruggia | he has an *alibi | and they | *believe him",1.0),
("She was in his room, inside a trunk.","she was in | *his room | inside a *trunk",.7),
("His fingerprints were already on file.","his *fingerprints | were already | on *file",.45),
("But police had filed his right thumb. This was the left.","but police had filed | his *right thumb | this was | the *left",.6),
("Two years later, he tried to sell her, and got caught.","*two years later | he tried to | *sell her | and got *caught",.5),
("He said he was taking her home to Italy.","he said he was | taking her *home | to *Italy",.55),
("Before the theft, art lovers knew her. After it, the whole world did.","*before the theft | art lovers | knew her | *after it | the *whole world did",.9),
("So who made her famous? Leonardo, or the thief?","so who made her | *famous? | *Leonardo | or the *thief?",.4)]
json.dump({"title":"Why Did Crowds Rush to See an Empty Wall? #shorts","voice":"af_heart","speed":.85,"lead":.12,"outro":.7,"music":"gen:frost","music_seed":70191,"music_db":-25,"music_drop":[[21.8,22.8]],"lines":[{"text":a,"caps":b,"gap":g} for a,b,g in L]},open("script.json","w"),indent=1)
print(sum(len(a.split()) for a,_,_ in L))
