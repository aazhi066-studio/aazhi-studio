"""Edit the text here, then: python3 -I gen_script.py  -> script.json. '#' lines open a chapter; a trailing {x} sets the pause in seconds."""
import json,re
from pathlib import Path
T='''
# Cold open
In August 1883, a policeman on a tiny island heard cannons. {0.7}
Heavy guns, far out at sea, all through the night. {0.6}
There were no guns. {0.9}
He was hearing a mountain blow itself apart, on the far side of an ocean. {0.8}
The Earth makes sounds like this more often than you think. And almost every time, we guess wrong. {0.6}
This is the story of six of them. One is still going, right now, as you watch. {1.0}

# 1. The guns that were not there
The island was Rodrigues, in the Indian Ocean. The policeman was James Wallis, its chief of police. {0.5}
He did a simple, careful thing. He wrote it down. {0.5}
Sounds from the east, like the distant roar of heavy guns. Again, and again, until three the next afternoon. {0.7}
East of Rodrigues, there is almost nothing but water, for thousands of kilometres. {0.5}
Then comes Indonesia. And there, Krakatoa was tearing itself open. {0.7}
Four thousand, eight hundred kilometres. Sound needs about four hours to cross that. {0.5}
So every shot he heard was already four hours old. {0.8}
Near the volcano, more than thirty-six thousand people died, most of them in the waves. {0.8}
Wallis could not have known. He had one pair of ears, and one honest description. {0.6}
But that week, other witnesses were awake. In weather stations around the world, the needles of barometers jumped. {0.5}
Then, hours later, they jumped again. The pressure wave had gone right around the planet, and come back. {0.5}
It did that at least three times. {0.8}
And here is the trick that runs through this whole story. {0.4}
One ear tells you that something happened. {0.4}
Two ears, with good clocks, can tell you which way. {0.4}
Three can give you a place. {0.9}
So what happens to a sound that never gets its second ear? {1.0}

# 2. The guns of Barisal
Go to the delta of Bengal, where great rivers come apart before they reach the sea. {0.5}
In the eighteen hundreds, people around the town of Barisal kept hearing guns. {0.5}
A dull boom, over flat water, with no ship, no fort, and no smoke. {0.7}
In December 1871, a traveller named Scott crossed the Sundarbans by steamer. {0.4}
The engine was so loud that he could barely hear anything else. It was a fellow passenger who told him the name. {0.5}
The Barisal guns. {0.8}
Learned men collected reports. A committee in Calcutta studied them. In 1895, the question reached the journal Nature, and letters came in for months. {0.6}
Belgium had a sound like it. So did Italy, and the coast of America. Each place had its own name for it. {0.7}
In America, scientists suspect small, shallow earthquakes. They also say that no one knows for sure. {0.8}
For Barisal, there may never be an answer. By one account, the guns have not been heard since about 1950. {0.6}
There were many ears. But as far as we know, there was no clock they all shared, and no needle writing it down. {0.6}
The sound came. Everyone looked up. And it was gone. {1.1}

# 3. The monster
A century later, we had better ears. We put them under the sea. {0.6}
In 1997, scientists were listening to the Pacific for underwater volcanoes. {0.5}
What they caught was something else. {0.7}
It was very low, and it climbed for about a minute. Speed it up sixteen times, and it says one word. {0.6}
Bloop. {1.0}
It was so loud that microphones thousands of kilometres apart all heard it. {0.5}
Louder than any animal we know. And that sentence was all the internet needed. {0.6}
If no known animal is that loud, then it must be an unknown one. Something huge. Something down there. {0.8}
Look at what happened. In 1883, people who knew cannons heard cannons. {0.5}
In our time, people who love monsters heard a monster. {0.8}
The scientists kept listening, further south. And near Antarctica, they recorded that kind of sound again, and again. {0.6}
It was ice. {0.9}
When a great body of ice cracks, it shakes the sea like a small earthquake. {0.5}
The Bloop matched. Nobody can point to the exact iceberg. But the monster was frozen water, breaking. {0.7}
At least you could hear that one, with a little help. {0.5}
The next one went right around the world, and nobody felt a thing. {1.1}

# 4. The hum nobody felt
The eleventh of November, 2018. {0.5}
Instruments in Africa begin to draw a wave. Then instruments across the world draw it too. {0.6}
It is smooth. It is regular. One slow swing, about every sixteen seconds, for twenty minutes or more. {0.6}
An earthquake is a mess, like a drawer of cutlery falling down the stairs. This was one clean note. {0.7}
It was far too low for any ear. And as far as we know, not one person felt it. {0.6}
It could have been missed completely. One person, watching the live earthquake screens, noticed, and shared it. {0.7}
Now count the ears. Not one. Not three. A whole planet of them. {0.5}
They pointed to the sea beside Mayotte, a small French island between Africa and Madagascar. {0.7}
And Mayotte was already afraid. {0.6}
Since May, the ground there had been shaking, again and again. At first, nobody could tell the people why. {0.6}
Satellite positioning showed that the whole island was sliding slowly to the east. {0.6}
In May 2019, a research ship went to look at the sea floor. {0.5}
Fifty kilometres from the island, on what had been open sea floor, stood a mountain. {0.6}
Eight hundred and twenty metres tall. Brand new. {0.9}
Magma had been draining out from under the island, to build a volcano in the dark. {0.6}
One leading explanation is that the emptying chamber was ringing, like air in a bottle when you blow across it. {0.6}
The Earth had announced the birth. And it took six months to find the child. {1.1}

# 5. Two clues, one fjord
After that, you would think that nothing could fool us. {0.6}
September 2023. The needles start to swing again. One beat every ninety-two seconds. {0.5}
An hour later, still going. A day later, still going. {0.6}
Nine days. {0.9}
Seismologists have a half-joking name for a signal like this. An unidentified seismic object. {0.6}
It took sixty-eight scientists, from fifteen countries, to take it apart. {0.5}
Because it was not one event. It was two. {0.6}
First, a mountainside fell into a fjord in Greenland, and threw up a giant wave. That part was over quickly. {0.6}
Then the water could not get out. It rocked from wall to wall, and each time, it leaned on the Earth. {0.6}
The crash was not the mystery. The mystery was the echo. {0.8}
So, four sounds. A volcano. A crack of ice. A mountain being born. A fjord that could not be still. {0.6}
And one in Bengal that got away. {0.6}
More ears, better clocks, and in the end, a name. {0.7}
That would be a good place to stop. {0.6}
But I have not been honest with you. {1.2}

# 6. The one that never stopped
Since this film began, a small light has been blinking in the corner of the picture. {0.6}
Perhaps you noticed. Perhaps you decided it did not matter. {0.7}
It blinks every twenty-six seconds. {0.8}
Because, more or less, so does the Earth. {1.0}
In the early 1960s, a scientist named Jack Oliver found a faint, steady pulse in his records. {0.5}
He traced it, roughly, to the Atlantic Ocean. {0.5}
He had paper and a few stations, and there was only so far he could go. {0.7}
More than forty years later, researchers with computers and far more stations ran into the same pulse. {0.4}
It was still there. {0.9}
They have placed it in the Gulf of Guinea, in the corner where the coast of Africa turns. {0.5}
So we have the ears. We have the clocks. We have the place. {0.6}
And we still cannot agree on what it is. {0.9}
One group says ocean waves, striking the sea floor at just the right spot. {0.5}
Another says a volcano. But no volcano is known at that exact place. {0.5}
In 2023, a team found that the note does not always hold still. Sometimes, it slides. {0.5}
One of the researchers compared it to a clarinet, ten kilometres long, buried in the ground. {0.7}
Nobody has seen the clarinet. {1.0}

# 7. What we hear
We like to think that a mystery ends when we find where it comes from. {0.6}
This one has an address. It is still a mystery. {0.8}
Go back to the policeman on his island. {0.5}
He was wrong about the guns. But he wrote down the time, and the direction, and what it was like. {0.6}
He did not say what it was. He said what it was like. {0.7}
That is why we still know his name. And every answer in this film began the same way. Somebody kept a record. {0.9}
So, the next time you hear something that you cannot explain, write it down. {0.5}
You may be somebody's second ear. {1.0}
And now, listen. {2.5}
There it was again. {1.0}
'''
L=[];C=[]
for r in T.strip().split('\n'):
    r=r.strip()
    if not r: continue
    if r[0]=='#': C.append({'title':r[2:],'line':len(L)}); continue
    m=re.match(r'(.*?)\s*\{([\d.]+)\}$',r); L.append({'text':m[1],'caps':m[1],'gap':float(m[2])})
json.dump({'title':'The Earth Made a Noise. Everyone Guessed Wrong.','format':'1920x1080','voice':'af_heart','speed':0.85,'lead':0.3,'outro':2.5,'music':'sections','music_seed':26083,'music_db':-26,'music_sections':[{'at':0,'style':'tide','seed':26083},{'at':115.5,'style':'dust','seed':26117},{'at':194.6,'style':'abyss','seed':26154},{'at':274.7,'style':'frost','seed':26201},{'at':372.6,'style':'ember','seed':26249},{'at':443.3,'style':'frost','seed':26293},{'at':524.4,'style':'tide','seed':26333}],'music_drop':[[9.1,11.0],[214.8,217.0],[252.7,255.0],[387.2,389.2],[442.7,443.7],[482.8,484.8],[562.2,566.3]],'chapters':C,'lines':L},open('script.json','w'),indent=1,ensure_ascii=False)
print(len(L),'lines',sum(len(l['text'].split()) for l in L),'words')
