import re
# One line each: C title, P text with {s:17a} and {n:12} where they stand, N number text.
def clean(s): return re.sub(r'\s+',' ',s).strip()
def plato(src,out):
    x=open(src,encoding='utf-8').read()
    x=x[x.index('<body'):]; x=re.sub(r'<head.*?</head>','',x,flags=re.S); x=re.sub(r'<note.*?</note>','',x,flags=re.S); x=re.sub(r'<del.*?</del>','',x,flags=re.S)
    x=re.sub(r'<milestone[^>]*unit="section"[^>]*n="([^"]+)"[^>]*/>',r'{s:\1}',x)
    x=re.sub(r'<milestone[^>]*unit="para"[^>]*/>','\x01',x)
    x=re.sub(r'<q[ >][^>]*>?|<q>','“',x).replace('</q>','”') if 'eng' in src else re.sub(r'</?q[^>]*>','',x)
    x=re.sub(r'<[^>]+>','',x); x=x.replace('&amp;','&').replace('ʼ','’')
    x=re.sub(r'\s+',' ',x)
    ps=[clean(p) for p in x.split('\x01')]
    # a mark before a paragraph's first word belongs to it
    res=[]; carry=''
    for p in ps:
        p=carry+p; carry=''
        m=re.search(r'((\{s:\w+\}\s*)+)$',p)
        if m: carry=m.group(1); p=p[:m.start()]
        p=re.sub(r'(\{s:\w+\})\s+',r'\1',p.strip())
        if p: res.append(p)
    open(out,'w').write('\n'.join('P\t'+p for p in res)+'\n'); print(out,len(res),'paragraphs',len(re.findall(r'\{s:',x)),'sections',sum(len(p.split()) for p in res),'words')
plato('tlg0059.tlg002.perseus-grc2.xml','greek.txt'); plato('tlg0059.tlg002.perseus-eng2.xml','english.txt')
t=open('pg731.txt',encoding='utf-8-sig').read().split('***')[2]
paras=[clean(p) for p in re.split(r'\n\s*\n',t)]
st=max(i for i,p in enumerate(paras) if re.match(r'Chapter I: .*Part I\.',p)); out=[];pend=[];last='';notes=0;lost=0
for p in paras[st:]:
    m=re.match(r'Chapter ([IVXL]+): (.*?)\.?—?\s*Part\s*([IVX]+)\.?$',p)
    if m:
        if m[1]!=last: out.append(['C','Chapter '+m[1]+'\t'+m[2].rstrip('.—')]); last=m[1]
        pend=[]; continue
    m=re.match(r'(\d+) ?[a-z*]* \(return\) ?\[(.*)$',p)
    if m:
        k=m[1]; txt=re.sub(r'^\s*Footnote \d+: ?','',m[2].strip()).rstrip(']').strip()
        for i in range(len(out)-1,max(-1,len(out)-40),-1):
            if out[i][0]=='P':
                new,c=re.subn(r' '+k+r'(?=[ ,.;]|$)','{n:%s}'%k,out[i][1],count=1)
                if c: out[i][1]=new; notes+=1; out.append(['N',k+'\t'+txt]); break
        else: lost+=1
        continue
    if not p or p.startswith('Chapter '): continue
    if out and out[-1][0]=='N' and re.match(r'.*\]$',p): out[-1][1]+=' '+p.rstrip(']'); continue
    out.append(['P',p])
open('gibbon.txt','w').write('\n'.join(a+'\t'+b for a,b in out)+'\n')
print('gibbon',sum(a=='P' for a,b in out),'paragraphs',sum(a=='C' for a,b in out),'chapters',notes,'notes',lost,'lost',sum(len(b.split()) for a,b in out),'words')
