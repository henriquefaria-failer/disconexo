"""Alinhamento monotônico (DP) dos fins de frase/vírgula estimados com as pausas detectadas;
depois redistribui as palavras entre âncoras por caracteres."""
import json, sys, align
import numpy as np
def refine(words, audio):
    sil=align.silences(audio,-38,0.12)
    B=[(i, words[i+1]['s'], words[i]['w'][-1]) for i in range(len(words)-1) if words[i]['w'][-1] in '.?!:,;…']
    S=[((a+b)/2,a,b) for a,b in sil]
    nB,nS=len(B),len(S); INF=1e9
    D=np.full((nB+1,nS+1),INF); P=np.zeros((nB+1,nS+1),dtype=int); D[0,:]=[sum(min(3.0,2*(S[k][2]-S[k][1])) for k in range(j)) for j in range(nS+1)]
    for i in range(1,nB+1):
        D[i,0]=D[i-1,0]+(0.6 if B[i-1][2] in '.?!:…' else 0.25)
    for i in range(1,nB+1):
        bi=B[i-1]; skipb=0.6 if bi[2] in '.?!:…' else 0.25
        for j in range(1,nS+1):
            m,a,b=S[j-1]; skips=min(3.0,2*(b-a))
            best=D[i-1,j]+skipb; p=1
            if D[i,j-1]+skips<best: best=D[i,j-1]+skips; p=2
            d=abs(bi[1]-b)
            if d<2.5:
                c=D[i-1,j-1]+d*0.8
                if c<best: best=c; p=3
            D[i,j]=best; P[i,j]=p
    i,j=nB,nS; anchors=[]
    while i>0 and j>0:
        p=P[i,j]
        if p==3: anchors.append((B[i-1][0]+1,S[j-1][1],S[j-1][2])); i-=1; j-=1
        elif p==1: i-=1
        else: j-=1
    anchors=sorted(anchors)
    out=[dict(w) for w in words]
    pts=[(0,out[0]['s'],None)]+[(k,b,a) for k,a,b in anchors]  # (word idx starting, start time, prev end time)
    for n,(k,t0,_) in enumerate(pts):
        k1 = pts[n+1][0] if n+1<len(pts) else len(out)
        end = pts[n+1][2] if n+1<len(pts) else words[-1]['e']
        seg=out[k:k1]
        if not seg or end<=t0: continue
        # speech-only time inside (t0,end)
        ivs=[]; t=t0
        for a,b in sil:
            if b<=t0 or a>=end: continue
            if a>t: ivs.append((t,a))
            t=max(t,b)
        if t<end: ivs.append((t,end))
        tot=sum(b-a for a,b in ivs) or (end-t0); 
        if not ivs: ivs=[(t0,end)]
        def at(x):
            for a,b in ivs:
                if x<=b-a: return a+x
                x-=b-a
            return ivs[-1][1]
        L=sum(len(w['w'])+1 for w in seg); acc=0
        for w in seg:
            w['s']=round(at(acc/L*tot),2); acc+=len(w['w'])+1; w['e']=round(at(acc/L*tot-1e-3),2)
    return out
if __name__=='__main__':
    w=refine(json.load(open(sys.argv[1])), sys.argv[2])
    json.dump(w,open(sys.argv[3],'w'),ensure_ascii=False)
