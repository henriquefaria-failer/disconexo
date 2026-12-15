"""Estimativa de tempo por palavra: blocos ancorados em pausas longas, proporcional a caracteres dentro do tempo de fala."""
import re, subprocess, json, sys
def silences(audio, n=-38, d=0.18):
    r = subprocess.run(['ffmpeg','-hide_banner','-i',audio,'-af',f'silencedetect=n={n}dB:d={d}','-f','null','-'],capture_output=True,text=True).stderr
    st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',r)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]
    return list(zip(st,en))
def dur(audio):
    return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',audio],capture_output=True,text=True).stdout)
def align(text, audio, anchor_tags=('[pause]','[long pause]'), min_anchor=1.0, skip=()):
    sil=silences(audio); T=dur(audio)
    # speech intervals
    sp=[]; t=0
    for a,b in sil:
        if a>t: sp.append((t,a))
        t=b
    if t<T: sp.append((t,T))
    # blocks split at anchor tags
    parts=re.split(r'(\[pause\]|\[long pause\])', text)
    blocks=[]; cur=''
    for p in parts:
        if p in anchor_tags: blocks.append(cur); cur=''
        else: cur+=p
    blocks.append(cur)
    longs=[(a,b) for a,b in sil if b-a>=min_anchor]
    # block i ends at longs[i] start (skip indices listed)
    bounds=[0.0]; li=0
    for i in range(len(blocks)-1):
        if i in skip: bounds.append(None); continue
        bounds.append(longs[li][1]); li+=1
    ends=[]; 
    words=[]
    # times: block k spans [start_k, start_{k+1}) ; for skipped anchors merge blocks
    merged=[]; 
    for i,bl in enumerate(blocks):
        if bounds[i] is None: merged[-1]=(merged[-1][0], merged[-1][1]+' '+bl)
        else: merged.append((bounds[i], bl))
    for k,(s0,bl) in enumerate(merged):
        s1 = merged[k+1][0] if k+1<len(merged) else T
        ivs=[(max(a,s0),min(b,s1)) for a,b in sp if b>s0 and a<s1]
        ivs=[(a,b) for a,b in ivs if b-a>0.05]
        tot=sum(b-a for a,b in ivs)
        ws=re.sub(r'\[[^\]]*\]','',bl).split()
        L=sum(len(w)+1 for w in ws); acc=0
        def at(x):
            for a,b in ivs:
                if x<=b-a: return a+x
                x-=b-a
            return ivs[-1][1]
        for w in ws:
            st=at(acc/L*tot); acc+=len(w)+1; en=at(acc/L*tot-1e-3)
            words.append({'w':w,'s':round(st,2),'e':round(en,2)})
    return words, sil
if __name__=='__main__':
    words,sil=align(open(sys.argv[1]).read(), sys.argv[2], skip=tuple(int(x) for x in sys.argv[4].split(',')) if len(sys.argv)>4 and sys.argv[4] else ())
    json.dump(words,open(sys.argv[3],'w'),ensure_ascii=False)
    # print sentence starts
    sent=True
    for w in words:
        if sent: print(f"{w['s']:7.2f} {w['w']}", end=' ')
        sent = w['w'][-1] in '.?!:'
        if sent: print()
