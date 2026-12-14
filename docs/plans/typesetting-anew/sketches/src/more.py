# The sketches from 18 on: a text and its box, pages laid one by one, texts that are tied (step 17). Run by build.py.
from mag import *
import unicodedata
N=lambda w:unicodedata.normalize('NFC',w).strip('.,;:·“”')
GRK=paras('greek.txt')[:3]; ENG=paras('english.txt')[:2]
def rows(*rw):
    o=''
    for x in rw:
        name,cls,tail=(x+('','') if isinstance(x,tuple) and len(x)==1 else x if isinstance(x,tuple) else (x,'',''))
        o+=f'<div class="rw {cls}">{name}{f"""<span class="w">{tail}</span>""" if tail else ""}</div>'
    return o
NORTH=['The aurora','The dogs let loose','The bear','The song of the bugs','At table','The long night','The Fram in the ice','Snow-shoes','From the log']
def win(doc,els,area,page='4',of='11',add=True,one=False):
    rw=f'<div class="rw f">{ic("shapes",15)}Surfaces</div><div class="rw f">{ic("inbox",15)}Inbox</div><div class="rw on">{ic("chevron-down",13)}{ic("book",14)}{doc}</div>'
    for e in els:
        n,c,t=(e,'','') if isinstance(e,str) else e
        rw+=f'<div class="rw e {c}">{n}{f"<span class=w>{t}</span>" if t else ""}</div>'
    return f'''<div class="w2"><div class="lst"><div class="h"><u class="on">{ic("house",17)}</u><u>{ic("library",17)}</u><u class="on">{ic("panel-left",17)}</u><span class="grow"></span><u>{ic("plus",17)}</u><u>{ic("ellipsis",17)}</u></div><div class="s">{ic("search",14)}Search the documents</div>{rw}</div>
    <div class="tt">{ic("book",16)}{doc}<span class="grow"></span>{ic("columns-2",16)}{ic("x",17)}{ic("settings",17)}</div>
    <div class="tl"><u>{ic("list-tree",17)}</u><s></s><u>{ic("network",17)}</u><u>{ic("file-text",17)}</u><u class="on">{ic("book-open",17)}</u><s></s><b>{page}</b>of {of}<s></s>{ic("minus",15)}<b>68 %</b>{ic("plus",15)}<s></s><u class="{"on" if one else ""}">{ic("rectangle-vertical",16)}</u><u class="{"" if one else "on"}">{ic("columns-2",16)}</u><s></s><u>{ic("undo-2",16)}</u><u>{ic("redo-2",16)}</u><u>{ic("search",16)}</u><span class="grow"></span>{f'<span class="b">{ic("plus",16)}Add{ic("chevron-down",13)}</span>' if add else ""}</div><div class="ar">{area}</div></div>'''
class Sp:
    "Two pages, or one, whose places are told in mm."
    def __init__(s,name,k=2.52,x=None,y=14,size=(210,280),pages=2,first=1):
        s.k=k; s.w,s.h=size[0]*k,size[1]*k; s.x=(1200-s.w*pages)/2 if x is None else x; s.y=y; s.name=name; s.pages=pages; s.first=first; s.ls=lines(name+'.pdf') if name else None
    def html(s): return ''.join(f'<img class="page" src="p-{s.name}-{s.first+n}.png" style="left:{s.x+n*s.w:.1f}px;top:{s.y}px;width:{s.w:.1f}px;height:{s.h:.1f}px">' for n in range(s.pages))
    def at(s,q,pad=0): return (s.x+(q['p']-s.first)*s.w+q['x']*s.k-pad,s.y+q['y']*s.k-pad,q['w']*s.k+2*pad,q['h']*s.k+2*pad)
    def word(s,p,w,nth=0):
        f=[z for l in s.ls[p-1] for z in l if N(z[4])==N(w)][nth]; g=72/25.4; return (s.x+(p-s.first)*s.w+f[0]/g*s.k-2,s.y+f[1]/g*s.k-1,(f[2]-f[0])/g*s.k+4,(f[3]-f[1])/g*s.k+2)
def tog(t,on): return f'<span class="tg {"on" if on else ""}">{t}<i></i></span>'
def bar2(x,y,c,body,scope='Only this page',tail='up',tx=60,menu='',letgo=False):
    return f'''<div class="bar {tail}" style="left:{x:.0f}px;top:{y:.0f}px;--t:{tx:.0f}px">{crumbs(*c)}<div class="row">{body}{'<span class="b">'+ic("rotate-ccw",15)+'</span>' if letgo else ''}<span class="sep"></span>{f'<span class="b scope">{scope}{ic("chevron-down",13)}</span>' if scope else ""}<span class="b">{ic("ellipsis",16)}</span></div>{menu}</div>'''
def cont(t,open_=False): return f'<span class="what">Contains</span><span class="b carryb" style="font-family:Literata">{t}{ic("chevron-down",13)}</span>'
def ghost(x,y,t): return f'<div class="gh" style="left:{x:.0f}px;top:{y:.0f}px">{ic("file-text",15)}{t}</div>'
def mn(x,y,inner,w=200,cls=''): return f'<div class="menu {cls}" style="left:{x:.0f}px;top:{y:.0f}px;min-width:{w}px">{inner}</div>'
def it(t,on=False,icon='',cls='',tail=''): return f'<span class="{"sel2" if on else ""} {cls}">{ic(icon,15) if icon else ""}{t}{f"<b class=r8>{tail}</b>" if tail else ""}{ic("check",14) if on else ""}</span>'
def nb(q,s,n,cls='dsh',no=False,pad=5): return rect(s.at(q,pad),'bx '+cls,f'<span class="n {"no" if no else ""}">{n}</span>')
Dt=dict(D1,h=86)
base=[aurora(),bear(),P1,P2]
# 18 ---------------------------------------------------------------- an element into a box
mag('m-18',*base); s=Sp('m-18'); d=s.at(D1)
pl=lambda *x:[(e,'','') if e not in dict(x) else (e,)+dict(x)[e] for e in NORTH]
laid2=('The aurora',('','p. 4')),('The bear',('','p. 4'))
sk('element-to-box','An element given to a box','A box has been drawn on the page, as in sketch 14. An element is dragged onto it from the list at the left, or from the text beside the pages. Nothing is written in a box: it is given an element that is there. The list says on which page an element has its box, so that you see what is left to place.',
   win('The North',pl(*laid2,('The dogs let loose',('drag',''))),s.html()+rect(d,'ebox hot','<div class="m">The dogs let loose</div>')+ghost(d[0]+110,d[1]+128,'The dogs let loose')+cur(d[0]+104,d[1]+118)),'18')
mag('m-18a',*base,dogs()); s=Sp('m-18a')
sk('element-in-box','The element in its box','It is set at once, and the box shows what it contains. The element keeps what it has, its heading too: the switch Heading turns off the name of this one element, and not of those under it. It is the same setting as “Name as a heading” in the menu of the element, so it holds in every kind of file.',
   win('The North',pl(*laid2,('The dogs let loose',('on','p. 4'))),s.html()+rect(s.at(D1,4),'tk')+bar2(d[0]+10,d[1]-82,('Page 4','Box'),cont('The dogs let loose')+tog('Heading',True))),'18a')
# 18b, 19 ----------------------------------------------------------- chosen from the bar; a small text
q=lambda y0:dict(Q1,y=Q1['y']+y0,h=Q1['h']-y0)
plain=text(SONG,[Q1],size=9.4,lh=4.3,indent=False,head=HEAD('The song of the bugs',18,20))
mag('m-18b',*base,dogs(),plain); s=Sp('m-18b'); d=s.at(Q1)
tree=f'<div class="find">{ic("search",14)}<span>Find an element</span></div>'+''.join(it(e,e=='The song of the bugs',cls='tr',tail={'The aurora':'p. 4','The dogs let loose':'p. 4','The bear':'p. 4'}.get(e,'')) for e in NORTH[:6])+'<h4></h4>'+it('The text that runs from page to page',icon='file-text')+it('Page number',icon='type')
sk('choose-element','The same, from the box','Or the box is asked what it contains, and the element is chosen there. First in the list stand the elements; under them what a box can have besides: the text that runs from page to page, which then goes on in this box, and what the document says of itself, as the number of the page.',
   win('The North',pl(*laid2,('The dogs let loose',('','p. 4')),('The song of the bugs',('on','p. 4'))),s.html()+rect(s.at(Q1,4),'tk')+bar2(d[0]+2,d[1]-82,('Page 4','Box'),cont('The song of the bugs')+tog('Heading',True),menu=mn(74,-312,tree,300))),'18b')
mag('m-19',*base,dogs(),song()); s=Sp('m-19')
sty=f'<h4>Text style of this box</h4>'+it('As in the document')+it('Quotation',True)+it('Standfirst')+it('Small print')+'<h4></h4>'+it('New style…',icon='plus')
sk('small-text','A small text that stands by itself','A sentence or two on a page is an element too, placed wherever you like in the list. Here its heading has been turned off, and the box was given a style for its text. So nothing is formatted in the element itself. If the box is moved, its text goes with it; if the box is deleted, the text is still in the document.',
   win('The North',pl(*laid2,('The dogs let loose',('','p. 4')),('The song of the bugs',('on','p. 4'))),s.html()+rect(s.at(Q1,4),'tk')+bar2(d[0]+2,d[1]-82,('Page 4','Box'),cont('The song of the bugs')+tog('Heading',False)+f'<span class="b carryb">Quotation{ic("chevron-down",13)}</span>',menu=mn(340,66,sty,210))),'19')
# 20 ---------------------------------------------------------------- dragged out of the text
for v in ('','1'): subprocess.run(['typst','compile','--input',f'out={v}','textbook.typ',f'tb{v or 0}.pdf'],check=True); subprocess.run(['pdftoppm','-r','170','-png',f'tb{v or 0}.pdf',f'p-tb{v or 0}'],check=True)
SEA=[('Waves','',''),('The tides','',''),('Why there are two high waters','two',''),('Reading a tide table','two on',''),('Spring and neap','two',''),('Currents','','')]
s=Sp('tb0',k=3.0,size=(185,235)); R=dict(p=2,x=17,y=103.5,w=108,h=26); land=dict(p=2,x=132,y=103,w=36,h=55); d=s.at(land); w0=s.at(R,5)
sk('out-of-the-text','A text taken out of the text it stands in','An element, or a paragraph or two of one, is clicked on the page and dragged. Where you let go it gets a box of its own, and the text it stood in closes up after it. It is still where it was in the document: only its place on the page is another.',
   win('The Sea',SEA,s.html()+rect(w0,'pick')+rect(d,'ebox hot')+ghost(d[0]-46,d[1]+92,'Reading a tide table')+cur(d[0]-52,d[1]+82),page='63',of='212'),'20')
s=Sp('tb1',k=3.0,size=(185,235))
sc=mn(150,66,it('Only here',True)+it('Every “How to”')+'<h4></h4>'+it('Back into the text',icon='undo-2'),190)
sk('out-of-the-text-after','It has a box','The lines that were after it have moved up. If you have said of several elements that they are the same part of your own, here “How to”, the same can be done for all of them at once: each gets such a box on the page where it stands. “Back into the text” undoes it, as deleting the box does.',
   win('The Sea',SEA,s.html()+rect(s.at(land,4),'tk')+bar2(d[0]-330,d[1]+d[3]+20,('Page 63','Box'),cont('Reading a tide table')+tog('Heading',True),scope='Only here',tail='down',tx=370,menu=sc.replace('left:150px','left:298px')),page='63',of='212'),'20a')
# 21 ---------------------------------------------------------------- through several boxes
mag('m-all',aurora(),bear(),dogs(),table(),song(),P1,P2); s=Sp('m-all'); full=pl(('The aurora',('on','p. 4–5')),('The bear',('','p. 4–5')),('The dogs let loose',('','p. 4')),('The song of the bugs',('','p. 4')),('At table',('','p. 5')))
d=s.at(A2)
count=lambda t:f'<span class="what">{t}</span>'
sk('several-boxes','A text that runs through several boxes','Give the same element to another box, and its text goes on there. While one of the boxes is chosen, the others are outlined and numbered in the order the text runs. The order is that of the pages, and on a page that of the boxes on it.',
   win('The North',full,s.html()+nb(A1,s,1)+nb(A3,s,3)+nb(A2,s,2,'tk')+bar2(d[0]-250,d[1]+d[3]+20,('Page 5','Box'),cont('The aurora')+f'<span class="b">{ic("list-ordered",15)}Box 2 of 3</span>',tail='down',tx=300)),'21')
sk('another-order','Another order, said by hand','Press “Box 2 of 3”, and then the boxes in the order you want the text to run. Here the text has been sent from the first box to the small one under the picture, and the pointer is on its way to the last.',
   win('The North',full,s.html()+nb(A1,s,1,'')+nb(A3,s,2,'')+nb(A2,s,'?','dsh',True)+cur(d[0]+70,d[1]+170)+f'<div class="bar no" style="left:{d[0]-250:.0f}px;top:{d[1]+d[3]+20:.0f}px"><div class="row"><span class="what">Press the boxes in order</span><span class="b">Order of the pages</span><span class="exp">Done</span></div></div>'),'21a')
tint=[dict(q,fill='#f3ead8',inset=4) for q in (A1,A2,A3)]
mag('m-tint',aurora(*tint),bear(),dogs(),table(),song(),P1,P2); s=Sp('m-tint')
gm=mn(250,66,it('Only this page')+it('All boxes of “The aurora”',True)+it('All pages'),230)
sk('all-its-boxes','Something that holds for all the boxes of a text','Beside “Only this page” and the others there is one place more where something can hold: all the boxes that this text runs through. Here it is the ground of the boxes. No text is given a colour by the program; this one was chosen by hand.',
   win('The North',full,s.html()+nb(A1,s,1)+nb(A3,s,3)+nb(A2,s,2,'tk clear')+bar2(d[0]-150,d[1]+d[3]+20,('Page 5','Box'),f'<span class="what">Ground</span><span class="b carryb" style="gap:8px"><i class="swa" style="background:#f3ead8"></i>Sand{ic("chevron-down",13)}</span>',scope='All boxes of “The aurora”',tail='down',tx=200,letgo=True,menu=gm.replace('left:250px','left:196px'))),'21b')
# 22 ---------------------------------------------------------------- full
left=mag('m-full',aurora(),bear(B1),dogs(),song(),P1,P2); s=Sp('m-full'); d=s.at(B1); nl=round(left[1]/7.2)
wn=f'''<div class="warn" style="left:{d[0]+d[2]+22:.0f}px;top:{d[1]+120:.0f}px;width:290px"><div>{ic("triangle-alert",17)}<p>This box is full. {nl} lines of “The bear” are left over.</p></div><span class="b line">{ic("plus",15)}Go on in another box</span><span class="b line">{ic("maximize-2",15)}Make the box larger</span><span class="b line">{ic("type",15)}Make the text smaller</span><span class="b">Leave it</span></div>'''
sk('full-box','A box that is full','It says so beside the box, with the ways to mend it. “Go on in another box” lets you draw the next box there and then, on this page or another. Nothing is lost if you leave it: what is left over stands after the pages you have laid.',
   win('The North',pl(('The aurora',('','p. 4–5')),('The bear',('on','p. 4')),('The dogs let loose',('','p. 4')),('The song of the bugs',('','p. 4'))),s.html()+rect(s.at(B1,4),'tk',f'<div style="position:absolute;right:8px;bottom:8px;width:24px;height:24px;border-radius:6px;background:#fff3da;color:#a8741a;display:grid;place-items:center;outline:1px solid #d9b877">{ic("triangle-alert",15)}</div>')+wn),'22')
# 23 ---------------------------------------------------------------- a picture over the edges
s=Sp('m-all'); d=s.at(P1); ring=s.at(P1,4*s.k)
pm=mn(64,66,it('Goes round it',True)+it('Above and below only')+it('Is printed over it')+it('Is hidden by it'),200)
sk('over-the-edges','A picture over the edges of boxes','The picture was dragged out of its text to where it is to stand, over two boxes. The text of every box that it reaches goes round it, here both “The aurora” and “The bear”. Or the text is printed over it. The dashed line is how near the text may come.',
   win('The North',[(a,'' if a!='The aurora' else 'on',c) for a,b,c in full],s.html()+rect(ring,'dotm')+rect(d,'tk')+bar2(d[0]-120,d[1]+d[3]+26,('Page 4','Image'),f'<span class="what">Text</span><span class="b carryb">Goes round it{ic("chevron-down",13)}</span>'+val('4 mm')+ask('Nearer','Farther'),scope='Only here',tail='down',tx=200,letgo=True,menu=pm)),'23')
# 24 ---------------------------------------------------------------- what has no box yet
run=lambda t,ps,*q:text(ps,[r(p,24,24,162,232,cols=2,gut=8) for p in q],size=10,lh=4.7,head=HEAD(t,26,18))
LN=days(8,9)+story[10:26]; NIGHT=LN+days(0,8)
lay('m-rest',PAGE,6,[run('The long night',NIGHT[:22],1,2),run('The Fram in the ice',days(0,14),3),run('Snow-shoes',days(11,24),4),run('From the log',days(3,24)+days(0,3),5,6),*[words(p,15,267,60,str(p+7),weight='bold') for p in range(1,7)]])
mag('m-67',text(BEAR[2:]+days(12,14),[r(1,15,20,56,240,fill='#e8efec',inset=4)],size=9,lh=4.2,font='Libertinus Sans'),text(AUR[2:]+days(5,8),[r(1,77,130,118,130,cols=2),r(2,15,20,56,240)]),text(days(8,12),[r(2,77,20,56,96)]),pic(1,77,20,118,104),pic(2,77,124,118,136,gap=0),text(days(14,16)+days(17,18),[r(2,139,20,56,96,fill='#f3ead8',inset=4)],size=9,lh=4.2),n=(6,7))
def sheet(items,x0,y0,k,gap=34,per=3,rowh=None):
    o='';pos=[]
    for i,(f,a,no,c) in enumerate(items):
        w,h=210*k,280*k; x=x0+(i%per)*(2*w+gap); y=y0+(i//per)*(rowh or h+44); pos.append((x,y,2*w,h))
        for n in (0,1): o+=f'<img class="page" src="p-{f}-{a+n}.png" style="left:{x+n*w:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px"><div class="pgn" style="left:{x+n*w:.0f}px;top:{y+h+5:.0f}px;width:{w:.0f}px">{no+n}</div>'
    return o,pos
k=.84; top_,p1=sheet([('m-all',1,4,''),('m-67',1,6,'')],40,50,k); bot,p2=sheet([('m-rest',1,8,''),('m-rest',3,10,''),('m-rest',5,12,'')],40,390,k)
lb=lambda x,y,t,u='':f'<div class="lbl" style="left:{x}px;top:{y}px">{t}<small>{u}</small></div>'
lst24=pl(('The aurora',('','p. 4–7')),('The bear',('','p. 4–6')),('The dogs let loose',('','p. 4')),('The song of the bugs',('','p. 4')),('At table',('','p. 5')))
sk('not-yet-placed','What has no box yet','All of the document is on the pages from the start, one element after another. Page by page you draw boxes and give them elements. What has no box yet stands after the pages you have laid, as ordinary text from page to page, so the end of the document always shows what is left. When everything has a box, there is nothing there.',
   win('The North',lst24,top_+bot+lb(40,14,'Laid by hand','pages 4 to 7')+lb(40,354,'Not placed yet','The long night, The Fram in the ice, Snow-shoes, From the log'),page='4',of='13').replace('68 %','All pages'),'24')
g=p1[1]; mv=p1[0]
o25=top_.replace('class="page" src="p-m-67-1','class="page" data-x src="p-m-67-1')
pg=f'<span class="sel2 plain">{ic("file-plus",15)}Add a page after it</span>'+it('Add a page before it',icon='file-plus')+it('Copy its boxes to a new page',icon='copy-plus')+'<h4></h4>'+it('Design…',icon='layout-template')+'<h4></h4>'+it('Take the page away',icon='trash')
lbs=lb(40,14,'Laid by hand','pages 4 to 7')+lb(40,354,'Not placed yet','The long night, The Fram in the ice, Snow-shoes, From the log')
sk('pages-menu','Pages added and taken away','In the view of all pages, from the menu of a page. “Copy its boxes to a new page” gives a page with the same boxes, empty. Taking away a page that has boxes takes away the boxes and never a text: the elements stand among what is not placed yet.',
   win('The North',lst24,top_+bot+lbs+rect((g[0],g[1],g[2]/2,g[3]),'hl')+mn(g[0]+g[2]/2-30,g[1]+60,pg,230),page='6',of='13').replace('68 %','All pages'),'24a')
held=''.join(f'<img class="page" src="p-m-67-{n+1}.png" style="left:{mv[0]+50+n*g[2]/2:.0f}px;top:{mv[1]+40}px;width:{g[2]/2:.0f}px;height:{g[3]:.0f}px;opacity:.9;z-index:8;outline:2px solid var(--acc)">' for n in (0,1))
sk('pages-moved','Pages moved','A page, or two that face each other, is taken hold of and dragged. The line shows where it will stand. The numbers of the pages follow, and so does a text that runs through boxes on them, unless you have said its order by hand.',
   win('The North',lst24,top_.replace('src="p-m-67','data-x="" style2="" src="p-m-67')+bot+lbs+rect((g[0],g[1],g[2],g[3]),'','<div style="position:absolute;inset:0;background:#f3f1ec;opacity:.72"></div>')+held+rect((mv[0]-14,mv[1]-6,3,mv[3]+12),'ins')+cur(mv[0]+150,mv[1]+120),page='6',of='13').replace('68 %','All pages'),'24b')
# 25 ---------------------------------------------------------------- a design made of a page
def wf(rs,pics=()):
    z=104/210; return '<div class="wf">'+''.join(f'<i class="{c}" style="left:{q["x"]*z:.1f}px;top:{q["y"]*z:.1f}px;width:{q["w"]*z:.1f}px;height:{q["h"]*z:.1f}px"></i>' for q,c in [*[(a,'t') for a in rs],*[(a,'p') for a in pics]])+'</div>'
DES=[('Text',wf([r(1,24,24,77,232),r(1,109,24,77,232)])),('Picture over the page',wf([r(1,24,180,162,76)],[r(1,0,0,210,160)])),('Three columns',wf([r(1,15,20,56,240),r(1,77,20,56,240),r(1,139,20,56,240)]))]
mine=wf([r(1,15,20,56,150),r(1,77,20,56,150),B1,D1,Q1],[P1])
dz=lambda l,w,c='':f'<div class="dz {c}">{w}<span>{l}</span></div>'
s=Sp('m-all',x=24); pg4=(s.x,s.y,s.w,s.h)
desm=f'<div class="dg" style="grid-template-columns:repeat(3,1fr)">{"".join(dz(*x) for x in DES)}</div><h4></h4><div style="display:flex;gap:16px;align-items:center;padding:8px 8px 4px">{mine}<div><b style="font-weight:600">A design of this page</b><div class="inp" style="width:210px">Two texts and a song</div><div style="font-size:12.5px;color:var(--ink3);margin:6px 0 10px;width:212px">Its boxes, without what they contain</div><span class="exp">Make the design</span></div></div>'
sk('design-of-a-page','A design made of a page','A page that came out well can be used again. Its design is its boxes and how they look, without what they contain. It gets a name and stands among the designs of the document, for other pages to be made by.',
   win('The North',full,s.html()+f'<div class="pageo" style="left:{pg4[0]}px;top:{pg4[1]}px;width:{pg4[2]}px;height:{pg4[3]}px"></div>'+bar2(pg4[0]+pg4[2]+24,60,('Page 4',),f'<span class="what">Design</span><span class="b carryb">Of its own{ic("chevron-down",13)}</span>',tail='no',menu=mn(0,64,desm,440,'dess'))),'25')
mag('m-des',text(NIGHT,[dict(A1)],head=HEAD('The long night',30,20)),P1,n=(8,9)); s=Sp('m-des',first=1,pages=1,x=70); 
em=lambda q,t,hot=False:rect(s.at(q),'ebox '+('hot' if hot else 'th'),f'<div class="m">{t}</div>')
two=f'''<div class="note" style="left:{s.x+s.w+40:.0f}px;top:250px;width:330px"><h4>Where a change holds</h4><p>A box changed at “Every page like this” is changed on every page of the design, here pages 4, 8 and 12.</p><p style="margin-top:8px">At “Only this page” it is changed on this page, and stays so.</p></div>'''
d=s.at(D1)
sk('design-chosen','The design chosen for another page','Page 8 has been given the design, and its boxes wait to be told what they contain: “The long night” was given the first, and “Snow-shoes” is on its way. The note at the right belongs to the sketch and not to the window.',
   win('The North',pl(('The aurora',('','p. 4–7')),('The bear',('','p. 4–6')),('The dogs let loose',('','p. 4')),('The song of the bugs',('','p. 4')),('At table',('','p. 5')),('The long night',('','p. 8')),('Snow-shoes',('drag',''))),s.html()+em(B1,'')+em(D1,'Snow-shoes',True)+em(Q1,'Choose an element')+ghost(d[0]+120,d[1]+130,'Snow-shoes')+cur(d[0]+114,d[1]+120)+rect((s.at(B1)[0]+10,s.at(B1)[1]+10,s.at(B1)[2]-20,60),'','<div style="text-align:center;color:var(--acc2);font-weight:500">Choose an element</div>')+bar2(s.x+s.w+40,60,('Page 8',),f'<span class="what">Design</span><span class="b carryb">Two texts and a song{ic("chevron-down",13)}</span>',tail='no')+two,page='8',of='13',one=True),'25a')
# 26 ---------------------------------------------------------------- tied texts
TP=[150,200]; GL=r(1,22,20,106,160); ER=r(2,22,20,106,160)
gk=lambda *q,**m:text(GRK,list(q),size=11.4,lh=5.5,justify=True,**m)
en=lambda *q,**m:text(ENG,list(q),size=10,lh=4.75,justify=True,**m)
fo=[words(1,22,186,40,'12',weight='bold'),words(2,88,186,40,'13',right=True,weight='bold')]
lay('t-1',TP,2,[gk(GL),en(ER),*fo]); s=Sp('t-1',k=3.62,size=TP,y=6)
AP=[('Introduction','',''),('The speech','on','p. 12–96'),('The translation','on','p. 13–97'),('Commentary','',''),('Bibliography','','')]
a=s.word(1,'δικαστήριον'); b=s.word(2,'court')
arc=lambda a,b,c='#3f7174',dash='':f'<svg class="tie" style="left:0;top:0" width="1200" height="735"><path d="M{a[0]+a[2]:.0f} {a[1]+a[3]/2:.0f} C {a[0]+a[2]+120:.0f} {a[1]+a[3]/2:.0f}, {b[0]-120:.0f} {b[1]+b[3]/2:.0f}, {b[0]:.0f} {b[1]+b[3]/2:.0f}" fill="none" stroke="{c}" stroke-width="2" {dash}/></svg>'
sk('tie','Two texts held together at a place','Two texts that run side by side come out of step when one is longer than the other. Take a word in one of them, press Tie, and press the word that belongs with it in the other. Here they are a text and its translation, but they can be any two texts.',
   win('The speech',AP,s.html()+rect(a,'wd')+rect(b,'wd b2')+arc(a,(b[0]+10,b[1]+12,0,0),dash='stroke-dasharray="5 5"')+cur(b[0]+14,b[1]+12)+f'<div class="bar up" style="left:{a[0]-120:.0f}px;top:{a[1]-84:.0f}px;--t:{120+a[2]/2:.0f}px">{crumbs("Page 12","Text","Paragraph","Line","Word")}<div class="row"><span class="b on">{ic("link-2",15)}Tie</span><span class="b">Press a word in another text</span><span class="b">{ic("x",15)}</span></div></div>',page='12',of='98'),'26')
# After it: the translation waits, so that the two words stand on facing pages; a later pair, where it would have come apart.
lay('t-2',TP,2,[gk(dict(GL)),en(dict(ER,h=160-4*4.75)),*fo]); s=Sp('t-2',k=3.62,size=TP,y=6); a=s.word(1,'δικαστήριον'); b=s.word(2,'court')
tm=mn(196,66,it('On the same page')+it('On pages that face each other',True),230)
sk('tied','The tie','The two words now always stand on the same page, or on pages that face each other. Where one text runs ahead, it ends early on its page and waits, whichever it is. The tie is of the texts and not of the page, so it holds when the letters, the margins or the words before it are changed.',
   win('The speech',AP,s.html()+rect(a,'wd')+rect(b,'wd')+arc(a,b)+f'<div style="left:{(a[0]+a[2]+b[0])/2-14:.0f}px;top:{(a[1]+b[1])/2-4:.0f}px;width:28px;height:28px;border-radius:50%;background:var(--acc);color:#fff;display:grid;place-items:center;z-index:9">{ic("link-2",15)}</div>'+bar2((a[0]+a[2]+b[0])/2-150,(a[1]+b[1])/2+64,('Pages 12 and 13','Tie'),f'<span class="what">Holds</span><span class="b carryb">On pages that face each other{ic("chevron-down",13)}</span><span class="b">{ic("unlink",15)}Let go</span>',scope='',tail='down',tx=150,menu=tm.replace('left:196px','left:60px')),page='12',of='98'),'26a')
# 27 ---------------------------------------------------------------- the three ways
op=lambda h,u,on:f'<span class="opt"><em class="ck {"on" if on else ""}" style="width:17px;height:17px">{ic("check",12) if on else ""}</em><div><b>{h}</b><u>{u}</u></div></span>'
from collections import Counter
ng=len(re.findall(r'\{\w+\}',' '.join(paras('greek.txt')))); pgk,pen=len(paras('greek.txt')),len(paras('english.txt'))
ways=f'<h4>The speech and The translation</h4>'+op('Where both have the same inline number',f'{ng} inline numbers in both',True)+op('Paragraph by paragraph',f'{pgk} paragraphs and {pen}',False)+op('Evenly between the ties','3 ties made by hand',False)
t=s.at(dict(ER)); marks=''
for p_ in (1,2):
    for l in s.ls[p_-1]:
        for z in l:
            if re.fullmatch(r'1[78][a-e]',z[4]): g_=72/25.4; marks+=rect((s.x+(p_-1)*s.w+z[0]/g_*s.k-3,s.y+z[1]/g_*s.k-2,(z[2]-z[0])/g_*s.k+6,(z[3]-z[1])/g_*s.k+4),'soft')
sk('in-step','Two texts kept in step all through','The bar of a box of either text also has “In step with”. There are three ways, each chosen by itself, and none of them is on until you choose it. Each first says what it has found, so that you can judge: here the paragraphs of the two texts do not match, but the numbers do. Ties made by hand hold beside any of them.',
   win('The speech',AP,s.html()+marks+rect(t,'bx')+bar2(t[0]-330,t[1]+150,('Page 13','Box'),cont('The translation')+f'<span class="b on">{ic("link-2",15)}In step with The speech{ic("chevron-down",13)}</span>',scope='All boxes of “The translation”',tail='no',menu=mn(206,66,ways,330)),page='12',of='98'),'27')
# 28 ---------------------------------------------------------------- where a page ends; a box as high as what it holds
cut=dict(GL,h=5.5*20)
lay('t-3',TP,2,[gk(cut),en(dict(ER,h=4.75*18)),*fo]); s=Sp('t-3',k=3.62,size=TP,y=6); c=s.at(cut); at_=c[1]+c[3]+3
sk('page-ends-here','Where a page ends, said by hand','Take a line, and say that the page ends after it. The rest goes on on the next page, and what is tied to it follows: here the translation ends at the same place by itself.',
   win('The speech',AP,s.html()+f'<div class="cutl" style="left:{c[0]-8:.0f}px;top:{at_:.0f}px;width:{c[2]+16:.0f}px"></div>'+rect((c[0]-4,at_-22,c[2]+8,19),'pick')+bar2(c[0]+30,at_+18,('Page 12','Text','Paragraph','Line'),f'<span class="b on">{ic("separator-horizontal",15)}The page ends here</span>',scope='',tail='down',tx=90,letgo=True),page='12',of='98'),'28')
NOTES=['{17a} πεπόνθατε, from πάσχω: how something has worked upon you. ἐπελαθόμην, from ἐπιλανθάνομαι: I forgot, with what is forgotten in the genitive.','{17b} δεινοῦ λέγειν: clever at speaking. It was said of those who were paid to teach it.','{17c} κεκαλλιεπημένους: made beautiful with fine words.']
COM=['{17a} The speech begins when the accusers have spoken. He says nothing yet of what he is accused of, but of how they spoke.','{17b} A clever speaker is here one who speaks the truth. The word is taken from the accusers and given back with another meaning.','{17c} He asks to be heard as a foreigner would be, who is forgiven for speaking as he was brought up to.']
G1=r(1,22,20,106,5.5*23.1); N1=r(1,22,159,106,21); E1=r(2,22,20,106,4.75*24.1); C1=r(2,22,154,106,26)
small=lambda ps,q:text(ps,[q],size=8.6,lh=4.15,font='Libertinus Sans',indent=False)
lay('t-4',TP,2,[gk(G1),small(NOTES,N1),en(E1),small(COM,C1),dict(k='line',p=1,x=22,y=155,w=30),dict(k='line',p=2,x=22,y=150,w=30),*fo]); s=Sp('t-4',k=3.62,size=TP,y=6); d=s.at(N1)
hm=mn(80,-84,it('Fixed at 21 mm')+it('As high as what it contains',True),230)
sk('four-texts','Four texts, two over each other','Two boxes on each page, each with a text of its own, kept in step by ties or numbers. The lower box can be as high as what it contains, up to as much of the page as you say, and the upper one has the rest. So the one gives way to the other from page to page, as notes at the foot of a page do.',
   win('The speech',[('Introduction','',''),('The speech','on','p. 12–96'),('Words','on','p. 12–96'),('The translation','on','p. 13–97'),('Commentary','on','p. 13–97'),('Bibliography','','')],s.html()+rect(s.at(dict(G1,h=131),5),'bx dsh')+rect(s.at(dict(E1,h=126),5),'bx dsh')+rect(s.at(C1,5),'bx dsh')+rect(s.at(N1,5),'tk')+bar2(d[0]+20,d[1]-92,('Page 12','Box'),f'<span class="what">Height</span><span class="b carryb">As high as what it contains{ic("chevron-down",13)}</span><span class="b" style="padding-right:2px">at most</span>'+val('50 %'),scope='All pages',tx=90,menu=hm),page='12',of='98'),'28a')
