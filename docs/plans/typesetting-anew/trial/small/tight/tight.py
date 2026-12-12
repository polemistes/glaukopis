# A line marked as too tight: the paragraph set again in two ways, and what
# becomes of that line and of the others. Run: python3 -I tight.py <gibbon.txt> <outdir>
import re,subprocess,sys,statistics as st
src,out=sys.argv[1],sys.argv[2]
t=open(src,encoding='utf8').read()
ps=[' '.join(p.split()) for p in re.split(r'\n+',t)]
ps=[re.sub(r'^[A-Z0-9]+ |\[\^?[^\]]*\]|[_*]','',p) for p in ps]
ps=[p for p in ps if 400<len(p)<1800 and p[0].isalpha() and not re.search(r'[#$<>@`\\{}|~=\[\]/"\']',p)][:300]
W,S=300,10.5
def lines(name,bodies):
    s=f'#set page(width:{W+60}pt,height:900pt,margin:30pt)\n#set text(font:"Libertinus Serif",size:{S}pt,lang:"en")\n#set par(justify:true)\n'
    s+='\n#pagebreak()\n'.join(bodies)
    open(f'{out}/{name}.typ','w').write(s)
    subprocess.run(['typst','compile',f'{out}/{name}.typ',f'{out}/{name}.pdf'],check=True)
    x=subprocess.run(['pdftotext','-bbox',f'{out}/{name}.pdf','-'],capture_output=True,text=True,check=True).stdout
    r=[]
    for pg in x.split('<page ')[1:]:
        L={}
        for a,y,b,w in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="[\d.]+">(.*?)</word>',pg):
            L.setdefault(round(float(y)),[]).append((float(a),float(b),w))
        r.append([([w for *_,w in l],st.mean(l[i+1][0]-l[i][1] for i in range(len(l)-1)) if len(l)>1 else None) for _,l in sorted(L.items())])
    return r
one=lines('as-set',ps)
case=[]
for p,ls in zip(ps,one):
    full=[(g,i) for i,(w,g) in enumerate(ls[:-1]) if g]
    if len(full)<4: continue
    g,i=min(full)
    case.append((p,ls,i,g))
norm=0.25*S
print(len(ps),'paragraphs;',len(case),'used; tightest line of each: median space',round(st.median(c[3] for c in case)/norm,2),'of the normal')
case=[c for c in case if c[3]<0.86*norm]
print(len(case),'with a line under 0.86 of the normal space')
def brk(p,ls,i):
    # a justified break before the last word of the line, found by its letters
    bare=lambda x: re.sub(r'[-\u2010\u00ad]','',x)
    before=bare(''.join(w for l in ls[:i+1] for w in l[0])); w=p.split(' '); n=0
    for k,x in enumerate(w):
        if n+len(bare(x))>=len(before): break
        n+=len(bare(x))
    return ' '.join(w[:k])+' #linebreak(justify:true) '+' '.join(w[k:])
def lim(p,g): return f'#[#set par(justification-limits:(spacing:(min:{min(99,100*g/norm+4):.1f}%,max:150%)))\n{p}]'
B=lines('break',[brk(p,l,i) for p,l,i,g in case]); M=lines('limit',[lim(p,g) for p,l,i,g in case])
def tell(name,R):
    same=0;wt=[];ww=[];n=0;ex=0
    for (p,ls,i,g),r in zip(case,R):
        gs=[x for _,x in r[:-1] if x]; o=[x for _,x in ls[:-1] if x]
        wt.append(min(gs)/norm); ww.append(max(gs)/norm-max(o)/norm)
        same+=any(x[0]==ls[i][0] for x in r); ex+=len(r)-len(ls)
        n+=max(gs)/norm>1.6 and max(o)/norm<=1.6
    print(f'{name}: the tight line still there {same} of {len(case)}; tightest space now, median {st.median(wt):.2f} (was {st.median(c[3] for c in case)/norm:.2f}); better {sum(a>c[3]/norm+.02 for a,c in zip(wt,case))}; a too wide line came instead {n}; lines more in all {ex}')
tell('a break before the last word',B); tell('asked for more air',M)

V=[B]+[lines(f'limit{j}',[lim(p,g+j*norm/100) for p,l,i,g in case]) for j in (-3,4,9)]
best=[]
for q,(p,ls,i,g) in enumerate(case):
    ok=[]
    for R in V+[M]:
        r=R[q]; gs=[x/norm for _,x in r[:-1] if x]
        if any(x[0]==ls[i][0] for x in r): continue
        ok.append((sum((1-x)**2*4 if x<1 else (x-1)**2 for x in gs)/len(gs),max(gs),id(r),r))
    best.append(min(ok)[3] if ok else ls)
tell('the best of the five',best)
print('lines before the marked one that came out otherwise, in the best:',sum(any(a[0]!=b[0] for a,b in zip(ls[:i],r)) for (p,ls,i,g),r in zip(case,best)),'of',len(case))
