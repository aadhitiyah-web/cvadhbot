#!/usr/bin/env python3
"""Indonesian (any syllable-timed language) aligner without ASR.
align_id.py voice.wav script.txt out.json [spoken.json]
Speech segments come from silence detection; script phrases (split at punctuation) are matched to segments with DP
on syllable rate; words inside a group are timed by syllable count."""
import sys, re, json, subprocess
wav, scr, out = sys.argv[1:4]
spoken = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {}
txt = open(scr).read().strip()
log = subprocess.run(['ffmpeg','-hide_banner','-i',wav,'-af','silencedetect=n=-35dB:d=0.22','-f','null','-'],capture_output=True,text=True).stderr
dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',wav],capture_output=True,text=True).stdout)
ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
segs=[]; cur=0.0
for a,b in zip(ss,se+[dur]*(len(ss)-len(se))):
    if a-cur>0.08: segs.append((cur,a))
    cur=b
if dur-cur>0.08: segs.append((cur,dur))
def syl(w):
    w=spoken.get(w,w).lower(); w=re.sub(r"[^a-z ]","",w)
    n=0
    for part in w.split():
        part=re.sub(r'(ai|au|oi|ei)','a',part); n+=max(1,len(re.findall(r'[aiueo]+',part)))
    return n
words=txt.split(); phr=[]; cur=[]
for i,w in enumerate(words):
    cur.append(i)
    if re.search(r'[.,!?;:]$',w): phr.append(cur); cur=[]
if cur: phr.append(cur)
clean=lambda w: re.sub(r'[.,!?;:"]+$','',w)
psyl=[sum(syl(clean(words[i])) for i in p) for p in phr]
sdur=[b-a for a,b in segs]
rate=sum(sdur)/sum(psyl)
import math
INF=1e18; P=len(phr); S=len(segs)
D=[[INF]*(S+1) for _ in range(P+1)]; B=[[None]*(S+1) for _ in range(P+1)]; D[0][0]=0
for i in range(P+1):
    for j in range(S+1):
        if D[i][j]>=INF: continue
        for a in (1,2,3):
            for b in (1,2,3):
                if i+a>P or j+b>S: continue
                sy=sum(psyl[i:i+a]); du=sum(sdur[j:j+b])
                c=D[i][j]+(math.log(du/(sy*rate)))**2*sy + 0.6*(a-1)+0.6*(b-1)
                if c<D[i+a][j+b]: D[i+a][j+b]=c; B[i+a][j+b]=(i,j)
groups=[]; i,j=P,S
while (i,j)!=(0,0):
    pi,pj=B[i][j]; groups.append((pi,i,pj,j)); i,j=pi,pj
groups.reverse(); res=[]
def place(widx,sg):
    tot=sum(b-a for a,b in sg); ws=[syl(clean(words[k])) for k in widx]; W=sum(ws)
    def tmap(x):
        for a,b in sg:
            if x<=b-a+1e-9: return a+x
            x-=b-a
        return sg[-1][1]
    acc=0
    for k,s in zip(widx,ws):
        st=tmap(acc/W*tot); acc+=s; en=tmap(acc/W*tot)
        res.append({'word':clean(words[k]),'start':round(st,2),'end':round(en,2)})
for pi,pe,sj,se_ in groups:
    ph=phr[pi:pe]; sg=segs[sj:se_]
    if len(ph)>1 and len(sg)>1:
        # snap: split phrases at the boundary whose syllable fraction best matches each internal silence
        cs=[0]; [cs.append(cs[-1]+psyl[pi+q]) for q in range(len(ph))]; tot=sum(b-a for a,b in sg)
        cut=[0]; acc=0
        for q in range(len(sg)-1):
            acc+=sg[q][1]-sg[q][0]; fr=acc/tot
            best=min(range(cut[-1]+1,len(ph)),key=lambda m:abs(cs[m]/cs[-1]-fr)) if cut[-1]+1<len(ph) else None
            cut.append(best)
        cut.append(len(ph)); seg_i=0; ok=all(c is not None for c in cut) and len(set(cut))==len(cut)
        if ok:
            for q in range(len(sg)): place([k for p in ph[cut[q]:cut[q+1]] for k in p],[sg[q]])
            continue
    place([k for p in ph for k in p],sg)
json.dump(res,open(out,'w'),indent=0,ensure_ascii=False)
print('segments',len(segs),'phrases',P,'rate %.3f s/syl'%rate)
for pi,pe,sj,se_ in groups: print('%5.2f-%5.2f'%(segs[sj][0],segs[se_-1][1]),' '.join(words[k] for p in phr[pi:pe] for k in p))
