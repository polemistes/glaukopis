# The pages of the sketches from 18 on, as boxes with texts and pictures: what stands where, in mm. `lay.typ` sets them.
import json,re,subprocess
T='../../trial/text/'
def paras(f):
    out=[]
    for l in open(T+f):
        k,_,t=l.rstrip('\n').partition('\t')
        if k=='P': out.append(re.sub(r'\s*\{s:(\w+)\}',r' {\1} ',t).replace('{ ','{').strip())
    return out
story=paras('story.txt')
days=lambda a,b:[p.replace('“','',1) if n==0 else p for n,p in enumerate(story[a:b])]
def r(p,x,y,w,h,**m): return dict(p=p,x=x,y=y,w=w,h=h,**m)
def text(ps,rects,size=9.4,lh=4.3,**m): return dict(k='text',paras=ps,rects=rects,size=size,lh=lh,**m)
def pic(p,x,y,w,h,**m): return dict(k='pic',p=p,x=x,y=y,w=w,h=h,**m)
def words(p,x,y,w,t,size=8.4,**m): return dict(k='words',p=p,x=x,y=y,w=w,t=t,size=size,**m)
def lay(name,page,pages,items):
    json.dump(dict(page=page,pages=pages,items=items),open(f'l-{name}.json','w'),ensure_ascii=False)
    subprocess.run(['typst','compile','--root','/','--input',f'spec=l-{name}.json','lay.typ',f'{name}.pdf'],check=True)
    subprocess.run(['pdftoppm','-r','170','-png',f'{name}.pdf',f'p-{name}'],check=True)
    left=json.loads(subprocess.run(['typst','query','--root','/','--input',f'spec=l-{name}.json','lay.typ','<left>','--field','value'],capture_output=True,text=True).stdout)
    return left[0]
