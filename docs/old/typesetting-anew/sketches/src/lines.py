import re,subprocess
def lines(pdf):
    x=subprocess.run(['pdftotext','-bbox',pdf,'-'],capture_output=True,text=True).stdout; out=[]
    for pg in x.split('<page ')[1:]:
        L={}
        for a,y,b,z,w in re.findall(r'xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>',pg): L.setdefault(round(float(z)),[]).append((float(a),float(y),float(b),float(z),w))
        out.append([l for _,l in sorted(L.items())])
    return out
