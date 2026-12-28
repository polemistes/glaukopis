# Data folders as v0.3.3 wrote them

Each folder here is a data folder of Glaukopis as the program of v0.3.3 left it, for `e2e/earlier-versions.mjs`, which
starts this version on a copy of each and has it convert what is in them.

**Nothing in them is made by hand.** The program of v0.3.3 itself wrote them, driven off-screen by its own script of the
same name (`git show v0.3.3:e2e/<name>.mjs`); where a script started the program on two folders, the second is `<name>-2`.
Without `logs/`, `work/` and the mark that a program has the folder.

| Folders | What is in them that this version no longer reads as it is |
| --- | --- |
| `tables` | Tables, each with a part for its caption, numbered or not |
| `figures`, `pictures-in-frames` | Images with their captions inside them |
| `line-numbers`, `verse`, `org` | Numbered lines, lines not counted and hidden, inline numbers |
| `rich-text-2`, `rich-text-headings` | Sheets of rich text, with headings set by hand |
| `comments`, `notes-placed`, `history`, `parts-in-order`, `kinds-of-passage`, `document-types` | Nothing but the shape of every project of v0.3.3: looks, parts by their kind |
| `rich-text` | A document with nothing in it, which is of no version |
| `notebook`, `notebook-stacks`, `snippets-tree`, `snippets-folders` | Snippets, and the notebook before them |

## How they were made

On Linux x86_64, 2026-12-28, with nothing of the computer in what was written: the writer is called *writer*, the computer
*desk*, and the folders lay under `/tmp`.

1. The program: `packaging/release-0.3.3/glaukopis-0.3.3-1-x86_64.pkg.tar.zst`, unpacked into a folder of its own with
   `bsdtar -xf`, not installed. It finds its resources beside itself.
2. Its scripts: `git archive v0.3.3 e2e src package.json | tar -x -C <folder>`, with a link to `node_modules` beside them.
   In `e2e/line-numbers.mjs` the line that removes the data folder at the end was taken out.
3. Each script, with a folder of its own for what it writes:

   ```sh
   env HOME=/tmp/glaukopis-earlier/home XDG_DATA_HOME=/tmp/glaukopis-earlier/home/data \
     USER=writer LOGNAME=writer USERNAME=writer TMPDIR=/tmp/glaukopis-earlier/data/<name> \
     GLAUKOPIS_E2E_BINARY=<folder of the program>/usr/bin/glaukopis GLAUKOPIS_E2E_KEEP=1 \
     bwrap --dev-bind / / --unshare-uts --hostname desk node <folder of the scripts>/e2e/<name>.mjs
   ```

   The harness of v0.3.3 gives the program a data folder of its own, but not a home: `HOME` is set to an empty folder by
   hand, so that it does not look for Zotero and Firefox in the home of whoever runs it. `USER` is what the program takes for
   the name of the writer, and `bwrap` gives the computer another name, which the program writes into Snippets.
4. What `TMPDIR/glaukopis-e2e-*` then holds is the data folder (not `…-config`, and not the folders of files that a script
   laid out to take in).
