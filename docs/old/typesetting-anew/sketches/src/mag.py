# The magazine of the sketches from 18 on: four texts and a verse from Nansen's Farthest North, in boxes over two pages.
from lay import *
PAGE=[210,280]
AUR=days(0,1)+story[18:21]+story[24:26]
BEAR=[p.replace('“','',1) if p.startswith('“Mon') else p for p in story[11:18]]
DOGS=days(3,5); TABLE=days(5,8)+story[8:9]+story[10:11]; SONG=['Put me in the boiling pot, and shut me down tight;','But don’t leave me out on a cold winter’s night.']
A1=r(1,15,20,118,150,cols=2); B1=r(1,139,20,56,150); D1=r(1,77,178,118,82,cols=2); Q1=r(1,15,178,56,82)
A2=r(2,15,20,56,128); A3=r(2,77,104,56,44); B2=r(2,139,104,56,156); T1=r(2,15,156,118,104,cols=2)
P1=pic(1,96,82,74,50,gap=4); P2=pic(2,77,20,118,78,gap=0)
HEAD=lambda t,size,h,fill='#1f5673':dict(t=t,size=size,h=h,fill=fill)
def foot(a,b): return [words(1,15,267,60,f'{a}',weight='bold'),words(1,24,267,90,'The North'),words(2,135,267,60,f'{b}',right=True,weight='bold')]
def aurora(*rects,**m): return text(AUR,list(rects) or [A1,A2,A3],head=HEAD('The aurora',30,20),**m)
def bear(*rects,head=True,fill='#e8efec',**m): return text(BEAR,[dict(q,fill=fill,inset=4) if fill else q for q in (rects or [B1,B2])],size=9,lh=4.2,font='Libertinus Sans',**(dict(head=HEAD('The bear',20,12,'#2e595c')) if head else {}),**m)
def dogs(*rects,**m): return text(DOGS,list(rects) or [D1],head=HEAD('The dogs let loose',18,11),**m)
def table(*rects,**m): return text(TABLE,list(rects) or [T1],head=HEAD('At table',18,11),**m)
def song(rect=Q1,**m): return text(SONG,[dict(rect,y=rect['y']+10,h=rect['h']-10)],size=17,lh=8.2,style='italic',fill='#2e595c',indent=False,**m)
def mag(name,*items,n=(4,5)): return lay(name,PAGE,2,[*items,*foot(*n)])
