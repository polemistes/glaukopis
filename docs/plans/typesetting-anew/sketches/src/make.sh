#!/bin/sh
# Makes all the sketches anew: the pages by Typst, the window round them by build.py, drawn by Firefox
# with a profile and a home of its own in ff/.
cd "$(dirname "$0")" || exit 1
t() { o=$1; shift; typst compile "$@" novel.typ "$o.pdf"; }
t novel; t novel-air --input min=90; t novel-gap --input gap=1.9; t novel-both --input gap=1.9 --input min=90
t novel-b --input size=10.15; t novel-more --input size=10.15 --input more=1
t novel-held --input size=10.15 --input more=1 --input pull=-0.012
typst compile textbook.typ textbook.pdf; typst compile --input moved=1 textbook.typ textbook-moved.pdf
typst compile --input k=-0.1 poster.typ poster-k.pdf; typst compile thumbs.typ thumbs.pdf
for f in novel novel-air novel-gap novel-both novel-b novel-more novel-held textbook textbook-moved; do pdftoppm -r 220 -png $f.pdf p-$f; done
pdftoppm -r 130 -png poster-k.pdf p-poster-k; pdftoppm -r 70 -png thumbs.pdf th
typst compile --input try=1 textbook.typ textbook-try.pdf; typst compile designs.typ designs.pdf
pdftoppm -r 220 -f 2 -png textbook-try.pdf p-textbook-try; pdftoppm -r 150 -png designs.pdf p-designs
# Pages the trial of the engine made.
T=../../trial/out; pdftoppm -r 200 -f 2 -l 2 -png $T/magazine.pdf p-mag; magick p-mag-2.png -shave 24x24 p-mag-2.png; cp $T/magazine.pdf mag.pdf
pdftoppm -r 24 -f 60 -l 115 -png $T/book.pdf bk
python3 -I -c "import json,subprocess; print(json.dumps([p for p in range(60,116) if 'Picture mentioned' in subprocess.run(['pdftotext','-f',str(p),'-l',str(p),'$T/book.pdf','-'],capture_output=True,text=True).stdout]))" > pics.json
python3 build.py "$@"
# From 29 on, beside what build.py writes: KEEP=1 python3 levels.py makes them alone.
python3 levels.py "$@"
[ -n "$KEEP" ] || rm -rf ff l-*.json bk-*.png pics.json p-*.png th-*.png *.pdf __pycache__
