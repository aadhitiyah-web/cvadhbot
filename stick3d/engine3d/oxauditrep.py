import json,glob
d=[]
for f in sorted(glob.glob('out/oxaudit_*.json')): d+=json.load(open(f))
d.sort(key=lambda r:r['f'])
SUBJ=[(0.0,15.1,'D'),(15.6,16.9,'S'),(17.5,18.3,'D'),(21.0,22.5,'SN'),(25.9,27.4,'J'),(30.0,31.4,'D'),(32.0,32.8,'J'),(33.2,33.9,'S'),(34.7,37.3,'D')]
def subj(t):
    for a,b,s in SUBJ:
        if a<=t<b: return s
    return ''
bad=[]
for r in d:
    t=r['t']; s=subj(t); why=[]
    if s:
        for n in s:
            a=[x for x in r['acts'] if x['n']==n]
            if not a or not a[0]['inF']: why.append('MISSING-'+n)
            elif a[0]['bl']: why.append('BLOCKED-'+n+str(a[0]['hit']))
            else:
                h=a[0]['hf']
                if h<0.12: why.append('tiny-'+n)
    if r['nearFrac']>=0.3: why.append('near %.2f'%r['nearFrac'])
    if r['inside']>=1: why.append('inside%d'%r['inside'])
    if why: bad.append((t,r['cam'],why))
runs=[];cur=None
for t,c,w in bad:
    if cur and t-cur['t1']<=0.21: cur['t1']=t; cur['w']|=set(w)
    else: cur={'t0':t,'t1':t,'w':set(w),'cam':c}; runs.append(cur)
print(len(d),'samples',len(bad),'bad')
for r in runs: print('%5.1f-%5.1f %s cam%s'%(r['t0'],r['t1'],sorted(r['w'])[:6],r['cam']))
