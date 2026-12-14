# The sketches: a window drawn round pages that Typst has set. Writes ../NN-name.png and ../index.html.
import re,json,os,subprocess,sys,shutil,html
from lines import lines
I=json.load(open('icons.json')); HERE=os.getcwd(); W,H=1440,820; CAP=104
def ic(n,s=16,c=''): return f'<svg class="i {c}" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{I[n]}</svg>'
CSS=open('style.css').read()
PT=72/25.4
class Page:
    def __init__(s,pdf,n,x,y,scale,wmm,hmm,img=None):
        s.pdf,s.n,s.x,s.y,s.k=pdf,n,x,y,scale; s.w=wmm*PT*scale; s.h=hmm*PT*scale
        s.L=lines(pdf+'.pdf')[n-1]; s.img=img or f'p-{pdf}-{n}.png'
    def html(s): return f'<img class="page" src="{s.img}" style="left:{s.x}px;top:{s.y}px;width:{s.w}px;height:{s.h}px">'
    def line(s,start):
        for i,l in enumerate(s.L):
            if ' '.join(w[4] for w in l).startswith(start): return i
        raise SystemExit('no line '+start)
    def box(s,a,b=None,px=0,py=0,w0=0,w1=None):
        ls=s.L[a:(b if b is not None else a)+1]; first=ls[0][w0:w1] if b is None else [w for l in ls for w in l]
        ws=first; x0=min(w[0] for w in ws)*s.k+s.x-px; x1=max(w[2] for w in ws)*s.k+s.x+px
        y0=min(w[1] for l in ls for w in l)*s.k+s.y-py; y1=max(w[3] for l in ls for w in l)*s.k+s.y+py
        return x0,y0,x1-x0,y1-y0
def rect(b,cls,inner=''): return f'<div class="{cls}" style="left:{b[0]:.1f}px;top:{b[1]:.1f}px;width:{b[2]:.1f}px;height:{b[3]:.1f}px">{inner}</div>'
def btn(t,icon=None,on=False,cls=''): return f'<span class="b {"on" if on else ""} {cls}">{ic(icon,15) if icon else ""}{t}</span>'
def crumbs(*c): return '<div class="crumbs">'+f'<i>{ic("chevron-right",11)}</i>'.join([f'<span>{x}</span>' for x in c[:-1]]+[f'<b>{c[-1]}</b>'])+'</div>'
def bar(x,y,c,what,body,scope,fixed=False,letgo=False,tail='down',tx=60,menu=''):
    return f'''<div class="bar {tail}" style="left:{x}px;top:{y}px;--t:{tx}px">{crumbs(*c)}<div class="row"><span class="what">{what}</span>{body}{btn("Fixed" if fixed else "Fix","pin",fixed)}{'<span class="b" >'+ic("rotate-ccw",15)+'</span>' if letgo else ''}<span class="sep"></span><span class="b scope">{scope}{ic("chevron-down",13)}</span><span class="b">{ic("ellipsis",16)}</span></div>{menu}</div>'''
def ask(a,b): return btn(a,'minus')+btn(b,'plus')
def val(v,typed=False): return f'<span class="val {"typed" if typed else ""}">{v}</span>'
def top(doc,view='Pages',right='',keep=None,zoom='Two pages'):
    tabs=''.join(f'<span class="tab {"on" if t==view else ""}">{ic(i,16)}{t}</span>' for t,i in (('Diagram','network'),('Text','file-text'),('Pages','book-open')))
    k='' if keep is None else f'<span class="keep {"on" if keep else ""}">{ic("lock" if keep else "lock-open",15)}Keep the pages<span class="sw"></span></span>'
    return f'<div class="top"><span class="b">{ic("panel-left",18)}</span><span class="b">{ic("house",18)}</span><span class="doc">{doc}</span><span class="tabs">{tabs}</span><span class="grow"></span>{k}<span class="b">{zoom}{ic("chevron-down",13)}</span><span class="b">{ic("search",17)}</span><span class="exp">{ic("share",15)}Export</span></div>'
cur=lambda x,y:f'<svg class="cur" style="left:{x}px;top:{y}px" width="22" height="22" viewBox="0 0 24 24" fill="#1f2528" stroke="#fff" stroke-width="1.5">{I["mouse-pointer-2"]}</svg>'
S=[]
def sk(name,title,say,inner,no=None): S.append((name,title,say,inner,no))
def spread(pdf,a,k,y,wmm,hmm,cx=W/2,dy=0):
    w=wmm*PT*k; return Page(pdf,a,cx-w,y,k,wmm,hmm),Page(pdf,a+1,cx,y,k,wmm,hmm)
NW,NH=125,195
# 1 ------------------------------------------------------------------ the types
names=[('Novel',125,195),('Manuscript',210,297),('Article',210,297),('Report',210,297),('Textbook',185,235),('Presentation',254,143),('Poster',297,420),('Leaflet',297,210)]
g=''
for i,(n,w,h) in enumerate(names):
    f=min(190/w,232/h); g+=f'<div class="card {"on" if i==0 else ""}"><div class="th"><img src="th-{i+1}.png" style="width:{w*f:.0f}px;height:{h*f:.0f}px"></div><span>{n}</span></div>'
def ch(l,v): return f'<div class="ch"><span>{l}</span><span class="sel">{v}{ic("chevron-down",13)}</span></div>'
sk('choosing','Choosing a document type','Your own text, set in each. Choose one and it is done. At the right are the few choices that make sense for that type.',
 top('Pride and Prejudice')+f'<div class="types">{g}</div><div class="side"><h2>Novel</h2>{ch("Page","125 × 195 mm")}{ch("Font","Libertinus Serif")}{ch("Chapters begin","On the next page")}{ch("Page numbers","At the foot")}{ch("Title at the top of pages","None")}<div class="go"><span class="exp">Use this</span></div></div>')
# 2 ------------------------------------------------------------------ at rest
a,b=spread('novel',1,1.36,28,NW,NH)
sk('at-rest','The pages, when nothing is clicked','Only the pages. No panel, no settings, no marks. You read it as a book until something needs to be different.',top('Pride and Prejudice')+a.html()+b.html())
# 3 ------------------------------------------------------------------ a margin
m=17*PT*1.36; menu=f'<div class="menu" style="right:34px;top:68px"><span>Only this page</span><span>This chapter</span><span class="sel2">{ic("check",14)}All pages</span></div>'
sk('margin','A margin','Point, and what you would get is outlined. Click, and one small bar appears. Drag it, ask for wider or narrower, or type a size, which fixes it. “All pages” changes the design itself.',
 top('Pride and Prejudice')+a.html()+b.html()+rect((a.x+a.w-m,a.y,m,a.h),'zone')+rect((b.x,b.y,m,b.h),'zone')+rect((b.x+m-1,b.y,2,b.h),'edge')+rect((a.x+a.w-m-1,a.y,2,a.h),'edge')
 +cur(b.x+m-6,470)+bar(b.x+m-72,330,('Page','Inner margin'),'Inner margin',val('17 mm')+ask('Narrower','Wider'),'All pages',tail='down',tx=68,menu=menu))
# 4, 5 --------------------------------------------------------------- a line
def lineview(pdf,k=2.5):
    P0=Page(pdf,2,0,0,k,NW,NH); i=P0.line('“Design!'); yy=P0.box(i)[1]
    return Page(pdf,2,(W-NW*PT*k)/2,400-yy,k,NW,NH),i
p,i=lineview('novel'); L=p.box(i+1,px=5,py=1); Q=p.box(i,i+2,px=14,py=8)
sk('line','A line that is too tight','The same bar, for a line. The first click takes the paragraph, the next goes further in: the line, then the space or the word. The path over the bar shows where you are, and takes you out again.',
 top('Pride and Prejudice',zoom='190 %')+p.html()+rect(Q,'around')+rect(L,'pick')+cur(L[0]+560,L[1]+16)+bar(L[0]+60,L[1]-96,('Page 3','Text','Paragraph','Line'),'Spaces',val('Tight')+ask('Tighter','Looser'),'Only here',tail='up',tx=60))
p,i=lineview('novel-air'); L=p.box(i+1,px=5,py=1); Q=p.box(i,i+2,px=14,py=8)
sk('line-after','The line, after “Looser”','The paragraph was set again, and the line broke in another place. You did not have to say how. If the same words come together like this again, it is remembered; if the margins or the font change, it no longer applies.',
 top('Pride and Prejudice',zoom='190 %')+p.html()+rect(Q,'around')+rect(L,'pick')+bar(L[0]+60,L[1]-96,('Page 3','Text','Paragraph','Line'),'Spaces',val('Looser')+ask('Tighter','Looser'),'Only here',letgo=True,tail='up',tx=60))
# 6 ------------------------------------------------------------------ two words
p,i=lineview('novel-gap',3.6); l=p.L[i]; j=next(n for n,w in enumerate(l) if w[4]=='so!')
x0=p.x+l[j][2]*p.k; x1=p.x+l[j+1][0]*p.k; B=p.box(i)
dx=W/2-x0; p.x+=dx; x0+=dx; x1+=dx
sk('two-words','The space between two words','One step further in. Here the space after the exclamation mark looked too large, so it was typed in, and a size that is typed is fixed. The other spaces of the line share the rest between them.',
 top('Pride and Prejudice',zoom='270 %')+p.html()+rect((x0,B[1]-2,x1-x0,B[3]+4),'pick tight')+bar(x0-290,B[1]-100,('Page 3','Text','Paragraph','Line','Space'),'Space',val('1.9 pt',True)+ask('Smaller','Larger'),'Only here',fixed=True,letgo=True,tail='up',tx=290+(x1-x0)/2))
# 7 ------------------------------------------------------------------ everything
a7=Page('novel',2,170,-150,1.95,NW,NH); i=a7.line('“But, my dear, you must'); i=a7.line('“My dear, you flatter'); Q=a7.box(i,i+3,px=10,py=2)
def r(l,v,two=True): return f'<div class="r"><span>{l}</span><span class="v">{v}</span>'+(f'<span class="pm">{ic("minus",13)}{ic("plus",13)}</span>' if two else f'<span class="pm one">{ic("chevron-down",13)}</span>')+'</div>'
def t(l,on=False): return f'<div class="r"><span>{l}</span><span class="box2 {"on" if on else ""}">{ic("check",12) if on else ""}</span></div>'
def seg(l,on,ns=('start','center','end','justify')): return f'<div class="r"><span>{l}</span><span class="seg">'+''.join(f'<u class="{"on" if n==on else ""}">{ic("text-align-"+n,15)}</u>' for n in ns)+'</span></div>'
def three(l,a,b,c): return f'<div class="r"><span>{l}</span><span class="tri"><u>{a}</u><u>{b}</u><u>{c}</u></span></div>'
def grp(l,v,op=False): return f'<div class="gr {"op" if op else ""}">{ic("chevron-down" if op else "chevron-right",14)}<span>{l}</span><span class="v">{v}</span></div>'
def pan(find,body): return f"""<div class="panel"><div class="ph"><h2>Paragraph</h2><span class="b scope">All like this{ic("chevron-down",13)}</span><span class="b">{ic("x",16)}</span></div>{find}{body}</div>"""
F0=f'<div class="find">{ic("search",15)}<span>Find an adjustment</span></div>'
first=r("Font","Libertinus Serif",two=False)+r("Size","10.3 pt")+r("Line spacing","14.5 pt")+seg("Alignment","justify")+r("First-line indent","4.4 mm")+r("Space before","None")+r("Space after","None")
G=[("Letters","Regular, black"),("Justification","Justified"),("Hyphenation","On"),("Indents","First line 4.4 mm"),("Keep together","2 lines, top and foot"),("Drop cap","None"),("Ground and border","None"),("Bullets and numbers","None"),("Tabs","None"),("Language","English")]
base=top('Pride and Prejudice',zoom='150 %')+a7.html()+rect(Q,'pick')
sk('everything','Everything about one thing','The three dots on the bar open all there is, but only for what was clicked: here a paragraph. What is used most is open at the top. The rest is in groups that say what they are set to, and stay closed until you want them.',
 base+pan(F0,first+'<div class="gap"></div>'+''.join(grp(*g) for g in G)),'7')
sk('everything-open','Two of the groups, opened','Justification and Hyphenation. Every group goes as deep as a professional needs, and nobody has to see it to set a novel.',
 base+pan(F0,'<div class="gap"></div>'+grp("Letters","Regular, black")+grp("Justification","",True)
 +'<div class="in">'+seg("Alignment","justify")+seg("Last line","start")+'<div class="hd"><u>Least</u><u>Best</u><u>Most</u></div>'+three("Word spacing","67 %","100 %","150 %")+three("Letter spacing","0 %","0 %","0 %")+r("Shortest last line","10 mm")+t("Punctuation outside the edge",True)+'</div>'
 +grp("Hyphenation","",True)+'<div class="in">'+t("Hyphenate",True)+r("Shortest word","5 letters")+r("Letters before the hyphen","2")+r("Letters after it","3")+r("Hyphens in a row","2 at most")+t("Words with a capital letter")+t("The last word of a page")+'</div>'
 +''.join(grp(*g) for g in G[3:5])),'7a')
def hit(g,x): return f'<p class="sub">{g}</p>{x}'
sk('everything-find','Finding an adjustment by its name','If you know what it is called, type it. The trade’s own words find it too, so “widow” and “orphan” lead to the lines left alone at the top or foot of a page.',
 base+pan(f'<div class="find act">{ic("search",15)}<span>widow<i></i></span></div>',hit("Keep together",r("Least lines at the top of a page","2")+r("Least lines at the foot of a page","2")+t("The whole paragraph on one page")+t("On the same page as the next"))+hit("Justification",r("Shortest last line","10 mm"))),'7b')
# 8 ------------------------------------------------------------------ a box
TW,TH=185,235
def tb(pdf,k,y,cx): w=TW*PT*k; return Page(pdf,1,cx-w,y,k,TW,TH),Page('textbook' if pdf=='textbook' else 'textbook-moved',2,cx,y,k,TW,TH)
k=1.08; a,b=tb('textbook',k,30,W/2+40); mm=PT*k
kb=(a.x+15*mm,a.y+102*mm,40*mm,50*mm)
dot=lambda c:f'<em style="background:{c}"></em>'
carry=f'''<div class="menu carry" style="left:128px;top:68px"><h4>This box carries</h4><span>{ic("file-text",14)}The text of the chapter</span><span>{ic("list",14)}Its notes</span><span>{ic("image",14)}Its pictures</span><h4>A part of the chapter</h4><span class="sel2">{dot("#3f7174")}Key terms{ic("check",14)}</span><span>{dot("#b9832a")}Try it yourself</span><span>{dot("#8a5a83")}Did you know</span><h4></h4><span>{ic("type",14)}Words of its own</span></div>'''
sk('box','A box that knows its element','The box beside the text carries the part called “Key terms” of the chapter it stands in. Every chapter’s own key terms come there by themselves. The names are those you have given the parts in your document.',
 top('The Sea')+a.html()+b.html()+rect((a.x+58*mm,a.y+24*mm,112*mm,196*mm),'around')+rect(kb,'pick handles')+bar(kb[0]+8,kb[1]-88,('Page','Box beside the text'),'Carries',f'<span class="b carryb">{dot("#3f7174")}Key terms{ic("chevron-down",13)}</span>','Every chapter',tail="up",tx=60,menu=carry))
# 9 ------------------------------------------------------------------ a picture fixed
a,b=tb('textbook-moved',k,30,W/2-150); pb=(b.x+17*mm,b.y+163*mm,151*mm,52*mm); old=(b.x+132*mm,b.y+27*mm,36*mm,46*mm)
hi=b.line('Spring and neap'); hb=b.box(hi,px=6,py=4)
warn=f'''<div class="warn" style="left:{b.x+b.w+26}px;top:{hb[1]-214}px"><div>{ic("triangle-alert",17)}<p>The heading “Spring and neap” now stands alone, with its text on the next page.</p></div><span class="b line">Move the heading too</span><span class="b line">Make the picture lower</span><span class="b">Leave it</span></div>'''
sk('picture','A picture placed fixed','Dragged to the foot of the page, and so fixed. It keeps that place on the page, and goes with its text if that comes to another page. What it spoils is said at once, beside where it is, with ways to mend it.',
 top('The Sea')+a.html()+b.html()+rect(old,'was')+rect(hb,'bad')+rect(pb,'pick handles',f'<span class="pinm">{ic("pin",14)}</span>')+warn+bar(pb[0]+118,pb[1]-92,('Page 63','Picture'),'Place',val('Foot of the page',True),'Only here',fixed=True,letgo=True,tail='up',tx=60))
# 10 ----------------------------------------------------------------- the poster
kp=.92; p=Page('poster-k',1,420,-40,kp,297,420,'p-poster-k-1.png'); M=PT*kp
gx=p.x+20*M+212*kp*.885; 
sk('poster','A poster: the space between two letters','Nothing new to learn. In large letters the W and the A stood too far apart, and were asked to come closer. The same bar, the same two ways: ask, or fix.',
 top('Midsummer concert',zoom='90 %')+p.html()+rect((GX:=p.x+225,p.y+59*M,20,58*M),'pick tight light')+bar(GX-50,p.y+59*M+58*M+16,('Poster','Title','Space between W and A'),'Space',val('Closer')+ask('Closer','Wider'),'Only here',letgo=True,tail='down',tx=56))
# 11 ----------------------------------------------------------------- the list
a=Page('novel-gap',2,250,28,1.36,NW,NH); b=Page('novel-both',2,250,28,1.36,NW,NH)
i=b.line('“Design!'); L=b.box(i+1,px=4,py=0)
l=a.L[i]; 
g=(b.x+b.L[i][6][2]*b.k,L[1]-L[3]-2,b.L[i][7][0]*b.k-b.L[i][6][2]*b.k,L[3])
def item(icn,h,s,off=False,on=False): return f'<div class="it {"off" if off else ""} {"hov" if on else ""}">{ic(icn,15)}<div><b>{h}</b><span>{s}</span></div>{ic("rotate-ccw",15)}</div>'
lst=f'''<div class="panel"><div class="ph"><h2>Page 3</h2><span class="grow"></span><span class="b">{ic("x",16)}</span></div><p class="sub">Adjusted by hand</p>
{item("type","Line: “likely that he may fall in love…”","Looser",on=True)}{item("pin","Space: “so! But”","Fixed at 1.9 pt")}
<p class="sub">Not in use now</p>{item("type","Line: “My dear, you flatter me…”","Looser. The font size has changed since.",off=True)}
<p class="foot">The whole document: 14 on 9 pages{ic("arrow-right",14)}</p></div>'''
sk('list','What was adjusted on a page','There when you want it, from the page’s own three dots. Point at one and it is shown on the page; the arrow lets it go. What no longer applies is kept apart, and needs nothing from you.',
 top('Pride and Prejudice',zoom='One page')+b.html()+rect(L,'pick')+rect(g,'soft')+lst)
# 12 ----------------------------------------------------------------- keep the pages
a,b=Page('novel-held',2,W/2-NW*PT*1.36-130,28,1.36,NW,NH),Page('novel-held',3,W/2-130,28,1.36,NW,NH)
i=a.line('“It is more'); i2=a.line('“But consider')
N1=a.box(i,i+1,px=5,py=1); N2=a.box(i2,len(a.L)-2,px=5,py=1)
note=f'''<div class="note" style="left:{b.x+b.w+28}px;top:120px"><h4>Since the pages were kept</h4><div><u class="g"></u><p>Page 3: a sentence was added, one line more.</p></div><div><u class="a"></u><p>Page 3: the next paragraph was set very slightly closer, one line less.</p></div><div>{ic("circle-check",16)}<p>No page has moved.</p></div></div>'''
sk('keep','Changing a text you thought was finished','“Keep the pages” is off until you turn it on. From then on a late change is made up for nearby, where it can be done without the text looking worse. Where it cannot, the pages move, and it says which.',
 top('Pride and Prejudice',keep=True)+a.html()+b.html()+rect(N1,'gold')+rect(N2,'soft')+note)
# 13 ----------------------------------------------------------------- what it saves
def strip(pdf,n,y,marks):
    o='';kk=.385;w=NW*PT*kk
    for q in range(n):
        x=330+q*(w+26); o+=f'<img class="page" src="p-{pdf}-{q+1}.png" style="left:{x}px;top:{y}px;width:{w}px;height:{NH*PT*kk}px"><span class="pn {marks.get(q,"")}" style="left:{x}px;top:{y+NH*PT*kk+5}px;width:{w}px">{q+2}</span>'
        if marks.get(q): o+=rect((x,y,w,NH*PT*kk),'frame '+marks[q])
    return o
lab=lambda y,h,s:f'<div class="lab" style="top:{y}px"><h4>{h}</h4><p>{s}</p></div>'
sk('keep-why','What keeping the pages saves','The same sentence added to the same chapter. These are real pages, set by Typst: without keeping, two lines go over to a page of their own and the next chapter moves.',
 strip("novel-b",4,-32,{})+strip('novel-more',5,232,{1:'r',2:'r',3:'r',4:'r'})+strip('novel-held',4,496,{1:'a'})+lab(70,'Before','The chapter fills its three pages exactly.')+lab(326,'A sentence added','Four pages come out otherwise. Page 5 has two lines on it.')+lab(582,'Added, the pages kept','One paragraph on page 3 is set closer, by about one part in a hundred of the size of the letters. The rest is as it was.'))
# 14 ----------------------------------------------------------------- a new box
def add(inner): return inner.replace('<span class="grow"></span>','<span class="grow"></span><span class="b addb">'+ic("plus",16)+'Add'+ic("chevron-down",13)+'</span>',1)
k=1.08; mm=PT*k; a,b=tb('textbook',k,30,W/2+40); nb=(b.x+132*mm,b.y+143*mm,36*mm,58*mm)
g1=f'<div class="guide v" style="left:{nb[0]}px;top:{b.y}px;height:{b.h}px"></div><div class="guide v" style="left:{nb[0]+nb[2]}px;top:{b.y}px;height:{b.h}px"></div>'
am=f'<div class="menu" style="right:214px;top:-6px;min-width:150px"><span class="sel2 plain">{ic("square",15)}Box</span><span>{ic("image",15)}Picture</span><span>{ic("minus",15)}Line</span><span>{ic("spline",15)}Shape</span></div>'
sk('new-box','Making a new box','Choose Box under Add, and draw it where you want it. It takes hold of the edges of what is there already, here the picture above, and its size is shown as you draw.',
 add(top('The Sea'))+a.html()+b.html()+g1+rect(nb,'draw')+f'<div class="size" style="left:{nb[0]+nb[2]+12}px;top:{nb[1]+nb[3]-8}px">36 × 58 mm</div>'+cur(nb[0]+nb[2]-3,nb[1]+nb[3]-3)+am)
b=Page('textbook-try',2,W/2+40,30,k,TW,TH)
carry2=carry.replace('class="sel2">'+dot("#3f7174")+'Key terms'+ic("check",14),'>'+dot("#3f7174")+'Key terms').replace('<span>'+dot("#b9832a")+'Try it yourself','<span class="sel2">'+dot("#b9832a")+'Try it yourself'+ic("check",14)).replace('left:128px;top:68px','left:-150px;top:68px')
sk('new-box-filled','The new box, and what it carries','Say what it carries, and it is filled at once. With “Every chapter”, each chapter that has a part called “Try it yourself” gets the box, and a chapter without one does not.',
 add(top('The Sea'))+a.html()+b.html()+rect(nb,'pick handles')+bar(nb[0]-250,nb[1]-88,('Page','Box'),'Carries',f'<span class="b carryb">{dot("#b9832a")}Try it yourself{ic("chevron-down",13)}</span>','Every chapter',tail='up',tx=280,menu=carry2),'14a')
# 15 ----------------------------------------------------------------- another design
p=Page('designs',1,150,30,k,TW,TH)
th=lambda n,l,c='':f'<div class="dz {c}"><img src="p-designs-{n}.png"><span>{l}</span></div>'
des=f'<div class="menu dess" style="left:0;top:76px"><div class="dg">{th(2,"Text")}{th(3,"Chapter opening")}{th(4,"Opening with picture","on")}{th(5,"Picture only")}{th(6,"Two columns")}<div class="dz new"><i>{ic("plus",20)}</i><span>New design</span></div></div></div>'
sk('design','Choosing another design for a page','Click the page itself. Its designs are shown as small pages, and pointing at one shows your page in it. The text flows into it by itself. It can hold for this page, or for the first page of every chapter.',
 top('The Sea',zoom='One page')+p.html()+f'<div class="pageo" style="left:{p.x}px;top:{p.y}px;width:{p.w}px;height:{p.h}px"></div>'+bar(p.x+p.w+26,60,('Chapter 4','Page 62'),'Design',f'<span class="val">Opening with picture</span>','Only this page',tail='no',menu=des))
# 16 ----------------------------------------------------------------- text round a picture
k6=1.28; p=Page('mag',1,(W-595*k6)/2,-34,k6,595/PT,794/PT,'p-mag-2.png'); cx,cy,R=p.x+211.5*k6,p.y+250*k6,88*k6; O=99*k6
men=f'<div class="menu" style="left:70px;top:68px;min-width:190px"><span class="sel2 plain">Its own shape{ic("check",14)}</span><span>A square</span><span>Above and below only</span><span>Over the text</span></div>'
sk('round-a-picture','Text round a picture','This page was really set this way by the trial of the engine. The dashed line is how near the text may come, and can be dragged.',
 top('Farthest North',zoom='130 %')+p.html()+f'<div class="ring" style="left:{cx-O}px;top:{cy-O}px;width:{2*O}px;height:{2*O}px"></div>'+rect((cx-R,cy-R,2*R,2*R),'pick handles')+bar(cx-150,cy+O+16,('Page 55','Picture'),'Text',f'<span class="b carryb">Its own shape{ic("chevron-down",13)}</span>'+val('4 mm')+ask('Nearer','Farther'),'Only here',tail='down',tx=150,menu=men))
# 17 ----------------------------------------------------------------- a long book
tw,thh=80,120; import math
pics=json.load(open('pics.json'))
def grid(a0,b0,y):
    o='';n=0
    for q in range(a0,b0+1):
        col=n%12; row=n//12; x=318+col*tw+(col//2)*18; yy=y+row*(thh+26); n+=1
        o+=f'<img class="page" src="bk-{q:03d}.png" style="left:{x}px;top:{yy}px;width:{tw}px;height:{thh}px"><span class="pn" style="left:{x}px;top:{yy+thh+3}px;width:{tw}px">{q}{"<em></em>" if q in pics else ""}</span>'
        if q==70: o+=f'<div class="here" style="left:{x-3}px;top:{yy-3}px;width:{tw+6}px;height:{thh+6}px"></div>'
        if q==81: o+=f'<div class="wn" style="left:{x+tw-20}px;top:{yy+5}px">{ic("triangle-alert",13)}</div>'
    return o
ol=[('The Extent of the Empire',1),('The Internal Prosperity',28),('The Constitution',64),('The Cruelty of Commodus',88),('The Sale of the Empire',107)]
out=f'<div class="outl"><div class="find">{ic("search",15)}<span>A page, or words in the text</span></div>'+''.join(f'<div class="ol {"on" if i==2 else ""}"><span>{"I II III IV V".split()[i]}</span><b>{n}</b><u>{q}</u></div>' for i,(n,q) in enumerate(ol))+'</div>'
h=lambda y,t:f'<div class="chh" style="top:{y}px">{t}</div>'
chips=f'<div class="chips"><span class="on">All</span><span><em></em>Adjusted by hand</span><span>{ic("triangle-alert",13)}Look at these</span></div>'
sk('long-book','Finding your way in a long book','“All pages”, chosen where the zoom is chosen. The chapters are those of your document. A dot is a page adjusted by hand, a triangle one where something no longer fits. Click a page and you are there. The pages are those of the trial’s book of 507.',
 top('Decline and Fall',zoom='All pages')+out+chips+h(50,'III. The Constitution in the Age of the Antonines')+grid(64,87,84)+h(384,'IV. The Cruelty, Follies and Murder of Commodus')+grid(88,106,418)+h(714,'V. The Sale of the Empire to Didius Julianus')+grid(107,111,746))
# 18 on -------------------------------------------------------------- texts and boxes (step 17)
exec(open('more.py').read())
# ------------------------------------------------------------------- out
only=sys.argv[1:]; prof=HERE+'/ff'; os.makedirs(prof,exist_ok=True)
open(prof+'/user.js','w').write('user_pref("layout.css.devPixelsPerPx","1.5");user_pref("browser.shell.checkDefaultBrowser",false);user_pref("datareporting.policy.dataSubmissionEnabled",false);user_pref("toolkit.telemetry.enabled",false);user_pref("app.normandy.enabled",false);user_pref("network.proxy.type",1);user_pref("network.proxy.http","127.0.0.1");user_pref("network.proxy.http_port",9);user_pref("network.proxy.ssl","127.0.0.1");user_pref("network.proxy.ssl_port",9);')
idx=''
c=0
for name,title,say,inner,no in S:
    if not (no and no[-1].isalpha()): c+=1
    n=no or str(c); fn=(n if len(re.sub('[a-z]','',n))>1 else '0'+n)+f'-{name}.png'
    idx+=f'<section><h2>{n}. {title}</h2><p>{say}</p><img src="{fn}"></section>'
    if only and n not in only: continue
    open('s.html','w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style><header><b>{n}</b><div><h1>{title}</h1><p>{say}</p></div></header>{inner if inner.startswith('<div class="w2"') else f'<div class="win">{inner}</div>'}')
    env=dict(os.environ,HOME=prof)
    r_=subprocess.run(['timeout','60','firefox','--headless','--no-remote','--profile',prof,'--screenshot',f'{HERE}/../{fn}',f'--window-size={W},{H+CAP}',f'file://{HERE}/s.html'],env=env,capture_output=True,text=True)
    if not os.path.exists('../'+fn): print(r_.stderr[-500:])
open('../index.html','w').write('<!doctype html><html lang=en><meta charset=utf-8><title>Sketches of the typesetting</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:1200px;margin:40px auto;padding:0 20px;color:#1f2528;background:#f7f5f0}img{width:100%;border:1px solid #d2cdc3;border-radius:8px}section{margin:0 0 56px}h2{margin:0 0 4px}p{margin:0 0 14px;max-width:75ch}</style><h1>Sketches of the typesetting</h1><p>Drawings, not a program. The pages in them are real pages set by Typst.</p>'+idx.replace('<img','<a href="#"></a><img').replace('<a href="#"></a>','')+'</html>')
os.path.exists('s.html') and os.remove('s.html')
