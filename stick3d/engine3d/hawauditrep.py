import json,glob
d=[]
for f in sorted(glob.glob('out/hawaudit_*.json')): d+=json.load(open(f))
d.sort(key=lambda r:r['f'])
SUBJ=[(2.0,2.9,'RO'),(5.9,9.3,'RO'),(9.6,12.2,'V'),(13.2,13.8,'V'),(20.9,22.5,'RO'),(24.0,25.0,'V'),(27.6,31.0,'ML'),(37.6,41.5,'V'),(43.9,49.3,'RO'),(54.5,56.2,'V')]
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
