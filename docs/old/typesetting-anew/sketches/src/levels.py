# The sketches from 29 on: levels, Set as, the two switches, a poster with empty boxes, and a type of one's own
# with its parts. Run by itself: python3 levels.py [numbers]. The window and its helpers are those of build.py and more.py.
import subprocess,os,sys,re
src=open('build.py').read(); exec(src[:src.index('# 1 ----')])
m=open('more.py').read(); exec('\n'.join(l for l in m[:m.index("Dt=dict(D1")].split('\n') if not l.startswith(('from ','GRK'))))
for n,a in dict(spread='what=spread',roman='what=spread num=II',contents='what=contents',fit='what=fit',apart='what=apart',intro='what=intro',winds='what=winds').items():
    subprocess.run(['typst','compile',*[x for i in a.split() for x in ('--input',i)],'levels.typ',f'lv-{n}.pdf'],check=True); subprocess.run(['pdftoppm','-r','200','-png',f'lv-{n}.pdf',f'p-lv-{n}'],check=True)
for n,a in dict(poster='full=1',poster0='k=0').items():
    subprocess.run(['typst','compile','--input',a,'poster2.typ',f'lv-{n}.pdf'],check=True); subprocess.run(['pdftoppm','-r','90','-png',f'lv-{n}.pdf',f'p-lv-{n}'],check=True)
CSS+='''
.lv{width:340px;right:0;top:0;bottom:0;background:var(--paper);border-left:1px solid var(--line2);padding:12px 14px;z-index:9;overflow:hidden}
.lv .ph{margin-bottom:8px}.lv .ph .b{margin-left:auto}.lv h3{font-size:12px;font-weight:600;color:var(--ink3);margin:14px 0 2px;display:flex}
.lr{display:flex;align-items:center;gap:8px;height:33px;border-bottom:1px solid var(--line);font-weight:500}.lr .n{width:14px;color:var(--ink3);font-weight:500}.lr .v{margin-left:auto;color:var(--ink3);font-weight:400;font-size:12.5px}.lr .i{color:var(--ink3)}.lr.op{border:0;color:var(--acc2);font-weight:600}.lr.op .i,.lr.op .n{color:var(--acc2)}
.lr .add{margin-left:auto;border:1px solid var(--line2);border-radius:5px;background:#fff;font-size:12px;padding:1px 9px;color:var(--ink2)}
.lo{background:#fff;border:1px solid var(--line2);border-radius:8px;margin:0 0 6px;padding:2px 10px 4px}.lo .q{display:flex;align-items:center;height:30px;border-bottom:1px solid var(--line);font-size:13px}.lo .q:last-child{border:0}.lo .q>span:first-child{color:var(--ink2);min-width:62px;flex:none;white-space:nowrap}.lo .q .c{margin-left:auto;display:flex;align-items:center;gap:5px;font-weight:500}.lo .q .c .i{color:var(--ink3)}
.fld{border:1px solid var(--line2);border-radius:5px;background:var(--paper);padding:1px 9px;min-width:118px;font-weight:500}.fld.act{border-color:var(--acc);background:#fff;box-shadow:0 0 0 3px rgba(63,113,116,.18)}.fld.act i{display:inline-block;width:1.5px;height:14px;background:var(--ink);vertical-align:-2px;margin-left:1px}
.lk{display:flex;gap:5px;margin-left:auto}.lk u{text-decoration:none;color:var(--acc2);font-weight:500;border:1px solid var(--line2);border-radius:5px;padding:0 5px;font-size:12px;line-height:21px;background:#fff;white-space:nowrap}
.sww{width:29px;height:17px;border-radius:9px;background:var(--line2);position:relative;margin-left:auto;display:inline-block}.sww:after{content:"";position:absolute;left:2px;top:2px;width:13px;height:13px;border-radius:50%;background:#fff}.sww.on{background:var(--acc)}.sww.on:after{left:14px}
.lr.gp{font:600 15px Literata;height:38px;color:var(--ink)}.lr.gp .v{font:400 12.5px Inter;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:200px}.lr.gp.op{color:var(--ink)}.ing{padding-left:4px;margin-bottom:8px}
.lp{display:flex;align-items:center;gap:7px;height:32px;color:var(--acc2);font-weight:500}.rw.e.l1{padding-left:38px}.rw.e.l2{padding-left:56px}.gre{color:var(--acc2);font-weight:600}
.tl .b.on{background:var(--soft)}.hint{font-size:12.5px;color:var(--ink3)}
.menu .lo span,.menu .lr span{padding:0;display:inline-flex}.menu .lo .q>span:first-child{display:block}.menu .lo .fld{padding:1px 9px;display:inline-block}.menu .lo .sww{display:inline-block}
.eb{border:1.6px dashed var(--acc);background:rgba(63,113,116,.07);display:grid;place-items:center;text-align:center;color:var(--acc2);font-weight:500;font-size:13px;line-height:1.35;padding:6px}.eb.hot{background:rgba(63,113,116,.2);outline:3px solid rgba(63,113,116,.25)}.eb .i{display:block;margin:0 auto 4px}
.veil{inset:0;background:rgba(31,37,40,.32);z-index:18}.dlg{z-index:19;background:#fff;border-radius:12px;box-shadow:0 24px 70px rgba(31,37,40,.35);padding:22px 24px;width:520px}.dlg h2{font:600 19px Literata;margin-bottom:12px}.dlg p{color:var(--ink2);margin:0 0 10px}.dlg h3{font-size:12.5px;font-weight:600;color:var(--ink3);margin:14px 0 4px}.dlg .ck{width:17px;height:17px;border-radius:5px;background:var(--acc);color:#fff;display:inline-grid;place-items:center;flex:none}.dlg .ck.no{background:#fff;border:1.5px solid var(--line2)}.dlg .two{columns:2;column-gap:26px}.dlg .two div{display:flex;gap:9px;align-items:center;height:28px;break-inside:avoid}.dlg .ft{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}.dlg .ft span:first-child{border:1px solid var(--line2);border-radius:7px;padding:0 14px;display:flex;align-items:center;font-weight:500}
.dlg .inp{font-weight:500;font-size:14.5px}
'''
CV=lambda t:f'<span class="c">{t}{ic("chevron-down",13)}</span>'
q=lambda l,v:f'<div class="q"><span>{l}</span>{v}</div>'
sw=lambda on:f'<i class="sww {"on" if on else ""}"></i>'
def lr(n,name,v='',op=False,add=False): return f'<div class="lr {"op" if op else ""}">{ic("chevron-down" if op else "chevron-right",14)}{f"<span class=n>{n}</span>" if n is not None else ""}<span>{name}</span>{"<span class=add>Add</span>" if add else f"<span class=v>{v}</span>" if v else ""}</div>'
def level(called,begins,first,number,shown,again,together,contents=True,act=False,**x):
    return '<div class="lo">'+q('Called',f'<span class="c"><span class="fld">{called}</span></span>')+q('Begins',CV(begins))+q('First page',CV(first))+q('Number',f'<span class="c"><span class="fld {"act" if act else ""}">{number}{"<i></i>" if act else ""}</span></span>')+q('Number shown',CV(shown))+(q('From 1 again',CV(again)) if again else '')+q('Name shown',sw(True))+q('Set together',CV(together))+q('After the heading',CV(x.get('after','The text goes on')))+q('In the contents',sw(contents))+q('Look','<span class="lk" style="margin-right:-3px"><u>Number</u><u>Name</u><u>First paragraph</u></span>')+'</div>'
def lv(body): return f'<div class="lv"><div class="ph"><h2>Levels</h2><span class="b">{ic("x",16)}</span></div>{body}</div>'
gp=lambda name,v='',op=False:f'<div class="lr gp {"op" if op else ""}">{ic("chevron-down" if op else "chevron-right",15)}<span>{name}</span>{f"<span class=v>{v}</span>" if v else ""}</div>'
plus=lambda t:f'<div class="lp">{ic("plus",15)}{t}</div>'
P1r,P2r,P3r,P4r=lr(1,'Part','Part I'),lr(2,'Chapter','Chapter 1'),lr(3,'Section','1.1'),lr('4','Below that','no number')
TREE=[('Preface','l1',''),('Introduction','l1',''),('Northern waters','l1',''),('The tides','l2 on',''),('The winds','l2',''),('The sea in winter','l2',''),('Southern waters','l1',''),('The currents','l2',''),('The shores','l2',''),('The river mouths','l1',''),('Winds by name','l1',''),('Bibliography','l1','')]
IS=['Preface','Chapter','Part','Chapter','Chapter','Chapter','Part','Chapter','Chapter','Chapter','Appendix','Bibliography']
said={0,1,9,10,11}
tree=lambda on=3,names=IS,mark=said:[(n,c.replace(' on','')+(' on' if i==on else ''),f'<b class="{"gre" if i in mark else ""}" style="font-weight:{600 if i in mark else 500}">{names[i]}</b>') for i,(n,c,_) in enumerate(TREE)]
def w(els,area,page,on=False,one=False,doc='The Sea',of='184'):
    h=win(doc,els,area,page=page,of=of,one=one)
    return h.replace('<span class="b">'+ic("plus",16)+'Add',f'<span class="b {"on" if on else ""}">{ic("list-ordered",16)}Levels</span><span class="b">'+ic("plus",16)+'Add',1)
GO=gp('Other parts','Title block, Contents, Preface …')
S=[]
other=lr(None,'Title block','1')+lr(None,'Contents','1')+lr(None,'Preface','1')+lr(None,'Appendix','1')+lr(None,'Bibliography','1')
A4=dict(size=(156,234)); k=2.62
sp=lambda n:Sp('lv-'+n,k=k,x=20,y=24,**A4)
ch=lambda **x:level('Chapter',x.pop('begins','On a right-hand page'),x.pop('first','Opening'),x.pop('num','Chapter 1'),'Always','Never',x.pop('tog','Number over the name'),**x)
# 29
sk('levels','What each level does','The button “Levels” opens this beside the pages. A level is how deep an element stands in the list at the left, and nothing else. Open one to see all that it does. Every line is changed where it stands, and the pages follow at once. A document type is this, filled in.',
 w(tree(),sp('spread').html()+lv(P1r+lr(2,'Chapter','',op=True)+ch()+P3r+P4r+plus('A level')+GO),'6',on=True),'29')
# 29a
s=sp('roman')
sk('a-number','A number is written as it is to be printed','Here “Chapter 1” has been made “I”, and the chapter has II before its name. Write Canto I, § 1 or Day 1, in any language. What you write is printed as you wrote it. A 1, an I or an a in it is where the number goes.',
 w(tree(),s.html()+lv(P1r+lr(2,'Chapter','',op=True)+ch(num='I',act=True,tog='Number before the name')+P3r+P4r+plus('A level')+GO),'6',on=True),'29a')
# 29b: what heading can be, and where it begins
def two(x,y,t,items,on,w_=250): return f'<div class="lbl" style="left:{x}px;top:{y}px;font-size:14px">{t}</div>'+mn(x,y+28,''.join(it(i,n==on) for n,i in enumerate(items)),w_)
sk('the-choices','What the lines can be','These are the same for every level, and in every document type. “From 1 again” has “Never” and each level over this one, by the name it has in the document: here a section. “Begins” is said by every level of itself: a part stands alone on its page where the chapter after it begins on a new one.',
 w(tree(),two(50,30,'Begins',['Where it comes','On the next page','On a right-hand page','On a left-hand page'],2)+two(620,30,'After the heading',['The text goes on','New page'],0,220)+two(330,30,'From 1 again, of a section',['Never','In each Part','In each Chapter'],2,262)+two(50,280,'Number shown',['Always','Where there is no name','Never'],0)+two(340,280,'Set together',['Number before the name','Number over the name','Number under the name','No, each by itself'],1,262)+two(50,500,'A level',['Over this','Under this'],-1)+two(340,500,'In the menu of a level',['Rename','Take this level away','Make it as it was in the type'],-1,262)+lv(P1r+lr(2,'Chapter','',op=True)+ch()+P3r+P4r+plus('A level')+GO),'6',on=True),'29b')
# 29c the number by itself
s=sp('apart'); NB=s.at(dict(p=1,x=5,y=12,w=130,h=205)); TB=s.at(dict(p=1,x=26,y=185,w=58,h=15))
sk('number-by-itself','The number and the name, each by itself','Drag the number off the name on the page, or choose “No, each by itself”. Each can then be placed, made larger, coloured and laid over the other, as any box. Here the number fills the page, and the name stands in it. It holds for every chapter, until you say otherwise of one.',
 w(tree(),s.html()+rect(NB,'tk clear')+rect(TB,'bx dsh')+bar2(NB[0]+20,NB[1]+250,('Page 14','Opening','Number'),f'<span class="what">Size</span>{ask("Smaller","Larger")}{val("790 pt")}<span class="sep"></span><span class="b">Colour <i class="swa" style="background:#1f5673"></i></span><span class="b">Back to the name</span>',scope='Every chapter',tail='no')+lv(P1r+lr(2,'Chapter','',op=True)+ch(num='1',begins='On a left-hand page',first='Number alone',tog='No, each by itself',after='New page')+P3r+P4r+plus('A level')+GO),'14',on=True),'29c')
# 30 set as
c=Sp('lv-contents',k=3.0,x=470,y=18,pages=1,**A4)
main=mn(8,112,it('Rename')+it('Not printed')+f'<h4></h4><span class="sel2 plain">Set as{ic("chevron-right",14)}</span>'+f'<span class="plain">Label{ic("chevron-right",14)}</span>'+it('Page numbers…')+'<h4></h4>'+it('Move or copy…')+it('Delete'),196)
sub=mn(210,186,it('As it stands',tail='Part')+'<h4>Levels</h4>'+it('Part')+it('Chapter',True)+it('Section')+'<h4>Other parts</h4>'+''.join(it(x) for x in ('Preface','Abstract','Appendix','Dedication'))+it('More…')+'<h4></h4>'+it('A part of your own…',icon='plus'),214)
sk('set-as','An exception: Set as','The introduction stands beside the parts, so by its place it would be one. “Set as” makes it a chapter, and what stands under it follows as sections. At the end of each row is what it is; those in green were set by hand. Labels of your own, as Character or Idea, are in “Label”, and change nothing that is printed.',
 w(tree(1),c.html()+main+sub+cur(330,288),'iii',one=True),'30')
# 31 other parts
A=level('Appendix','On the next page','Opening','A','Always','','Number before the name')
sk('other-parts','The other parts','Under the levels stand the parts that a document of this type may have, with how many there are, or “Add”. Each is opened as a level is, and has the same lines. “A part of your own” is one more of them, as an Interlude, and can be chosen under “Set as” like the others.',
 w(tree(10),c.html().replace('left:470','left:200')+lv(P1r+P2r+P3r+P4r+plus('A level')+gp('Other parts','',True)+lr(None,'Title block','1')+lr(None,'Dedication',add=True)+lr(None,'Contents','1')+lr(None,'Preface','1')+lr(None,'Appendix','',op=True)+A+lr(None,'Bibliography','1')+plus('A part of your own')),'iii',on=True,one=True),'31')
# 32 page numbers
s=Sp('lv-intro',k=2.62,x=190,y=24,**A4); NN=s.at(dict(p=2,x=73,y=214.5,w=10,h=6))
WR=mn(418,66,it('1, 2, 3',True)+it('i, ii, iii')+it('I, II, III')+it('a, b, c')+it('A, B, C')+it('Your own…'),140)
SC=mn(598,66,it('Only this page')+it('From here on',True)+it('In “Introduction”')+it('Every chapter')+it('All pages'),180)
sk('page-numbers','Page numbers, said where they are','Click the number of any page. It is shown or not, the page is counted or not, it is the number you write, in the way you choose; and all of it holds for this page alone, or from here on, until something else is said on a later page. Number from 7, leave a page of pictures out of the count, or show no numbers from here on.',
 w(tree(1),s.html()+rect(NN,'wd')+bar2(NN[0]-420,NN[1]-300,('Page 1','Page number'),f'{tog("Shown",True)}{tog("Counted",True)}<span class="sep"></span><span class="what">This page is</span>{val("1",True)}<span class="sep"></span><span class="b">1, 2, 3{ic("chevron-down",13)}</span>',scope='From here on',tail='no',menu=WR+SC),'1'),'32')
# 32a from an element
rr=lambda a_,b_,c_='':f'<div class="lr"><span>{a_}</span><span class="v">{b_}</span></div>'
box=f'<div class="menu" style="left:8px;top:250px;width:352px;padding:14px 16px"><div style="font:600 15px Literata;margin-bottom:8px">Page numbers from “Winds by name”</div><div class="lo" style="border:0;padding:0">'+q('Shown',sw(True))+q('Counted',sw(True))+q('Its first page is','<span class="c"><span class="fld" style="min-width:60px">1</span></span>')+q('Written','<span class="c"><span class="fld act" style="min-width:60px">A-1<i></i></span></span>')+q('Holds',CV('From here on'))+'</div><h4></h4><div style="font-size:12px;font-weight:600;color:var(--ink3);margin:8px 0 0">In this document</div>'+rr('Title block','not shown')+rr('Contents','i, ii, iii')+rr('Introduction','1, 2, 3, from 1')+rr('Winds by name','A-1, A-2, from 1')+'</div>'
sk('page-numbers-of-an-element','The same, from an element','“Page numbers…” in the menu of an element says it from the page where that element begins. Under it stands every place in the document where something is said of page numbers, and each can be pressed. What a document type says of them is the same, said beforehand, and is changed or taken away here.',
 w(tree(10),Sp('lv-winds',k=3.0,x=470,y=18,pages=1,**A4).html()+box,'A-1',one=True),'32a')
# 33 the box switch
f=Sp('lv-fit',k=4.1,x=280,y=-40,pages=1,**A4)
B=f.at(dict(p=1,x=97,y=24,w=41,h=88))
sk('a-box-shrinks','Everything in a box made smaller to fit','One switch on the box: “Shrink to fit”. All that is in it is made smaller alike, until it has room, and no smaller than you say. Every box has it. Off, what has no room is not printed, and the sign at the box says so.',
 w(tree(),f.html()+rect(B,'tk')+bar2(B[0]-420,B[1]+B[3]+16,('Page 8','Box'),f'<span class="what">Contains</span><span class="b carryb" style="font-family:Literata">A tide table{ic("chevron-down",13)}</span>{tog("Heading",True)}<span class="sep"></span>{tog("Shrink to fit",True)}<span class="hint">down to</span>{val("70 %")}',scope='Only this page',tail='down',tx=500),'8',one=True),'33')
# 34 the object switch
F=f.at(dict(p=1,x=22,y=48.2,w=68,h=11))
mm=mn(606,64,it('Only here')+it('In “The tides”')+it('All formulas',True),180)
sk('a-formula-shrinks','One thing made smaller to fit','The other switch is on the image, the table or the formula itself: “Make smaller to fit”. It alone is made smaller, to the room where it stands, and the text round it keeps its size. It holds here alone, or for all formulas, all images or all tables.',
 w(tree(),f.html()+rect(F,'tk')+bar2(F[0]-60,F[1]+F[3]+16,('Page 8','Text','Formula'),f'<span class="what">Size</span>{ask("Smaller","Larger")}<span class="sep"></span>{tog("Make smaller to fit",True)}',scope='All formulas',tail='down',tx=180,menu=mn(330,70,it('Only here')+it('In “The tides”')+it('All formulas',True),180)),'8',one=True),'34')
# 35 a poster
pk=1.66; po=lambda n:Sp('lv-'+n,k=pk,x=250,y=20,pages=1,size=(297,420))
PE=['An evening of songs','Sunday 21 June','The Old Boathouse','Tickets']
p=po('poster0'); bx=dict(i=dict(p=1,x=0,y=0,w=297,h=214),t=dict(p=1,x=20,y=292,w=257,h=44),a=dict(p=1,x=20,y=350,w=80,h=50),b=dict(p=1,x=108.5,y=350,w=80,h=50),c=dict(p=1,x=197,y=350,w=80,h=50))
eb=lambda n,t,icn='file-text',hot=False:rect(p.at(bx[n]),'eb '+('hot' if hot else ''),f'<span>{ic(icn,18)}{t}</span>')
rw=lambda on=():[(e,'on' if e in on else '',('p. 1' if e in on else '')) for e in PE]
sk('empty-boxes','A poster, as the type gives it','The type has boxes, and nothing in them but the name of the document. You drag an element or an image into each, or press it and choose. Any element can go in any box. A box left empty is not printed.',
 w(rw(('An evening of songs',)),p.html()+eb('i','Drag an image here','image')+rect(p.at(bx['t']),'','<div style="font:italic 500 23px/1.25 Literata;color:#12444a;padding-top:8px">An evening of songs<br>from the sea</div>')+eb('a','Drag an element here',hot=True)+eb('b','Drag an element here')+eb('c','Drag an element here')+ghost(p.at(bx['a'])[0]+34,p.at(bx['a'])[1]+46,'Sunday 21 June')+cur(p.at(bx['a'])[0]+26,p.at(bx['a'])[1]+38),'1',one=True,doc='Waves',of='1'),'35')
# 36 own type
PT_=['Title block','Contents','Preface','Appendix','Bibliography','Dedication','Copyright page']
dl=f'<div class="veil"></div><div class="dlg" style="left:340px;top:60px"><h2>Save as a type of your own</h2><h3 style="margin-top:0">Name</h3><div class="inp">Books of the sea<i style="display:inline-block;width:1.5px;height:16px;background:var(--ink);vertical-align:-3px;margin-left:1px"></i></div><h3>Levels</h3><p style="margin:0">Part, Chapter, Section</p><h3>Parts that come with it</h3><div class="two">'+''.join(f'<div><span class="ck {"no" if i>4 else ""}">{ic("check",12) if i<5 else ""}</span>{x}</div>' for i,x in enumerate(PT_))+'</div><h3>Pages</h3><p style="margin:0">156 × 234 mm, Libertinus Serif, and the designs of its pages</p><div class="ft"><span>Cancel</span><span class="exp">Save</span></div></div>'
sk('a-type-of-your-own','A type of your own, with its parts','Those that the document has are checked, in the order they stand. Whoever chooses the type has them under “Other parts” with “Add”, as in the types that come with Glaukopis. No limits or requirements are asked for.',
 w(tree(),sp('spread').html()+lv(P1r+P2r+P3r+P4r+plus('A level')+gp('Other parts','',True)+other)+dl,'6',on=True),'36')
only=sys.argv[1:]; prof=HERE+'/ff'; os.makedirs(prof,exist_ok=True)
pr=src[src.index("open(prof+'/user.js'"):]; exec(pr[:pr.index('\n')])
idx=''
for name,title,say,inner,n in S:
    fn=f'{n}-{name}.png'; idx+=f'<section><h2>{n}. {title}</h2><p>{say}</p><img src="{fn}"></section>'
    if only and n not in only: continue
    open('s.html','w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style><header><b>{n}</b><div><h1>{title}</h1><p>{say}</p></div></header>{inner}')
    subprocess.run(['timeout','60','firefox','--headless','--no-remote','--profile',prof,'--screenshot',f'{HERE}/../{fn}',f'--window-size={W},{H+CAP}',f'file://{HERE}/s.html'],env=dict(os.environ,HOME=prof),capture_output=True)
t=open('../index.html').read().split('<!--levels-->')[0].replace('</html>','')
open('../index.html','w').write(t+'<!--levels-->'+idx+'</html>')
os.path.exists('s.html') and os.remove('s.html')
