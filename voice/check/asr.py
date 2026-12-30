import sys,glob,json,os
from faster_whisper import WhisperModel
j=sys.argv[1];m=WhisperModel('large-v3',device='cpu',compute_type='int8');o={}
for p in sorted(glob.glob(f'voice/out/{j}/*.wav')):
    s,_=m.transcribe(p,language='ta',word_timestamps=True,beam_size=5,condition_on_previous_text=False);s=list(s)
    o[os.path.basename(p)]={'text':' '.join(a.text.strip() for a in s),'lp':[round(a.avg_logprob,2) for a in s],'words':[[w.word,round(w.start,2),round(w.end,2)] for a in s for w in a.words]};print(p,o[os.path.basename(p)]['text'],flush=True)
json.dump(o,open(f'voice/out/{j}/asr.json','w'),ensure_ascii=False,indent=0)
