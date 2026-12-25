"""Edit the text here, then: python3 -I gen_script.py  -> script.json. '#' lines open a chapter; a trailing {x} sets the pause in seconds."""
import json,re
from pathlib import Path
T='''
# Cold open
In August 1831, the sun turned blue. {0.7}
In some places it looked green. In others, purple. {0.6}
Then the summer went cold, and nobody knew why. {0.6}
The answer was a volcano. One of the biggest eruptions of its century. {0.5}
And no one wrote that they had seen it. {0.9}
So how does the Earth explode, and nobody notice? {0.6}
We followed five of these missing volcanoes. Two have been found. Three are still out there. {1.0}

# 1. The witness in the ice
Start with the only witness that never sleeps. {0.5}
On Greenland and Antarctica, snow falls every year, and the next year buries it. {0.4}
Press down centuries of snow, and you get a diary made of ice. {0.6}
A big eruption throws sulfur high above the clouds. It drifts for months, and some of it falls with the snow. {0.5}
So drill a core, count the layers, and measure the sulfur. {0.4}
Quiet year. Quiet year. Quiet year. {0.6}
Spike. {0.9}
If the spike is at only one end of the world, the volcano was probably near that end. {0.4}
If it is at both ends, look to the tropics. {0.6}
The ice can tell you when. It can hint at where. {0.4}
But it cannot give you a name. {1.0}

# 2. The city under the ash
In the layer for the late 1250s, there is a monster. {0.5}
By one estimate, no eruption in seven thousand years had put more sulfur into the sky. {0.6}
For about thirty years, scientists knew the size of the crime, and not the place. {0.6}
Then a team went to Lombok, an island in Indonesia, just east of Bali. {0.5}
They found thick pumice, and charred wood from the right century. {0.5}
And they had something better. A story. {0.7}
Old texts, kept on palm leaves, told of a mountain called Samalas. {0.4}
They said it collapsed, and buried a royal city named Pamatan. {0.7}
In 2013, the team matched the island's volcanic glass to glass from the ice at both poles. {0.5}
The mountain was real. The year was 1257. {0.6}
Pamatan itself has never been confirmed. If the story is right, a whole city is still down there. {0.7}
Now, a warning, because this story is often told too neatly. {0.4}
In England, 1258 was a year of hunger. It is tempting to blame the volcano for all of it. {0.5}
But a later study found that the famine had begun before the eruption. {0.4}
The volcano did not start that disaster. It made it worse. {0.6}
Remember that. It will matter again. {1.0}

# 3. The man who stared at the sun
Next, the coldest case. {0.5}
December 1808. Bogota, high in the Andes. {0.5}
Francisco Caldas runs the observatory. Every day, he measures the sky. {0.5}
And from the eleventh of December, the sky is wrong. {0.6}
He describes a transparent cloud that obstructs the sun's brilliance. {0.4}
It does not rain. It does not move on. It stays for weeks. {0.6}
Far to the south, in Lima, a doctor named Unanue is writing about strange glowing sunsets. {0.5}
Neither man writes the word volcano. {0.9}
They were looking at its shadow, spread over two hemispheres. {0.5}
Eight years later, Caldas was dead, shot during the war for independence. As far as we know, he never learned what he had seen. {0.8}
It took two centuries for researchers to put the two notebooks beside the ice. {0.5}
Together, they point to an eruption in the tropics, within a week or so of the fourth of December. {0.5}
We may know it almost to the day. {0.4}
We still do not know the mountain. {1.1}

# 4. The wrong suspect
Sometimes the detectives get their volcano. And it is the wrong one. {0.6}
In the ice of the 1450s, there is another giant. {0.4}
For years, the suspect was Kuwae, a drowned crater in the Pacific, in Vanuatu. {0.5}
It had the size. It had local legends of an island torn apart. {0.6}
Then the dating of the ice improved, and the spike moved to about 1458. {0.5}
And in 2019, scientists tested tiny grains of glass from that layer at the South Pole. {0.5}
Volcanic glass carries a chemical fingerprint. This one did not match Kuwae. {0.8}
Not everyone has closed the file. But the prime suspect may be innocent. {0.6}
And if it is, one of the largest eruptions in two thousand years belongs to a mountain nobody can name. {1.1}

# 5. The year without shadows
The oldest case is the darkest. {0.6}
The year is five thirty-six. {0.5}
The historian Procopius writes that the sun gave forth its light without brightness. {0.6}
In Italy, the statesman Cassiodorus marvels that at noon, people cast no shadows. {0.8}
In the tree rings of the north, it may be the coldest year in two thousand years. {0.5}
Four years later, the ice shows a second eruption. {0.6}
People have accused Iceland. Others point to North America, and perhaps more than one volcano at once. {0.5}
No verdict has held. {0.6}
But notice what these witnesses have in common. {0.5}
They saw the sun. They felt the cold. They wrote it down. {0.5}
Not one of them could say where it came from. {1.1}

# 6. The island with no one to ask
Which brings us back to the blue sun. {0.6}
In that cold summer of 1831, the composer Felix Mendelssohn was crossing the Alps. {0.4}
He wrote that it was as cold as in winter. {0.7}
The ice in Greenland held over six times more of the sulfur than Antarctica. So, look north. {0.5}
Inside that ice were splinters of glass, a tenth as wide as a human hair. {0.5}
A team led from Scotland tested them, one by one. {0.5}
Japan was close. But Japan kept careful records, and they showed no great eruption that year. {0.5}
So the team looked beyond Japan, to the Kuril Islands. Remote. Foggy. Almost empty. {0.5}
Colleagues had collected ash there years before, for other reasons. One had been studying ancient tsunamis. {0.6}
They compared the ash with the ice. {1.0}
A perfect fingerprint match. {0.7}
The volcano is called Zavaritskii, on an island called Simushir. The answer was published at the end of 2024. {0.5}
In the Cold War, the Soviet navy hid a submarine base on that same island. {0.4}
People had lived beside the answer, and kept a different secret. {1.0}

# 7. What it cost
Was it only a strange sun and a cold holiday? {0.6}
After 1831, the rains weakened over India and Africa. {0.5}
In 1832 and 1833, famine struck Guntur, on India's southeast coast. {0.6}
One later count says about a hundred and fifty thousand people died. Close to one in three. {1.0}
Did a volcano seven thousand kilometres away kill them? {0.6}
Remember England. The scientists say a link is plausible, not proven. {0.5}
And people in Guntur were also carrying heavy taxes, under the East India Company. {0.5}
A volcano can take away the rain. {0.4}
What happens next is decided by people. {1.1}

# 8. The answer
So, how does the Earth explode, and nobody notice? {0.7}
Here is what the five cases say. {0.5}
People did notice. {0.6}
A sky watcher in Bogota. A doctor in Lima. A composer in the snow. {0.5}
Each one held a single piece, and had no way to know there were others. {0.8}
Today we have satellites. A cloud like that could not hide. {0.5}
But the mountain can still surprise us, because most of the world's volcanoes are not closely watched. {0.5}
In 2022, two researchers used the ice to estimate the odds of an eruption on the scale of Tambora, the giant of 1815. {0.4}
In the next hundred years, about one in six. {0.9}
The roll of a die. {0.8}
Three of these five volcanoes still have no name. {0.5}
Somewhere, there is a quiet mountain that once dimmed the sun. {0.6}
And the people living beside it may have no idea. {1.0}
'''
L=[];C=[]
for r in T.strip().split('\n'):
    r=r.strip()
    if not r: continue
    if r[0]=='#': C.append({'title':r[2:],'line':len(L)}); continue
    m=re.match(r'(.*?)\s*\{([\d.]+)\}$',r); L.append({'text':m[1],'caps':m[1],'gap':float(m[2])})
json.dump({'title':'The Sun Turned Blue, and Nobody Knew Why','format':'1920x1080','voice':'af_heart','speed':0.85,'lead':0.3,'outro':2.5,'music':'gen:frost','music_seed':18310,'music_db':-26,'chapters':C,'lines':L},open('script.json','w'),indent=1,ensure_ascii=False)
print(len(L),'lines',sum(len(l['text'].split()) for l in L),'words')
