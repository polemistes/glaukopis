#!/usr/bin/env python3
"""Moves files of the window to another part, and mends all that names them.

  python3 scripts/move-files.py FROM TO [FROM TO ...]
  python3 scripts/move-files.py --list FILE        a line for each: FROM TO
  python3 scripts/move-files.py --names FROM TO name,name [name,name ...]

FROM and TO are written as they lie under `src/lib/`. Where FROM is a folder, all
in it is moved; where TO ends with a `/`, the file keeps its name in that folder.
The test beside a file goes with it.

What is mended: every import, mock and worker of the window and its tests; the
list of the parts (`src/parts.json`); and every place in a comment, a script or
a paper that is read today where such a file is named by its path. The files of
the window that were changed are then formatted.

`--names` is for what was taken out of one file and put into another by hand:
whoever imports those names from the first then imports them from the second. A
test that mocks the first is only told of, since what it mocks is its own.

`--leave FOLDER` leaves what is said of the files in a folder, as `crates`, where
another works at the same time. `--only-said` moves nothing, and mends only that,
for what was moved before.

Nothing is staged, and nothing is committed.
"""

import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = "src/lib/"
CODE = (".ts", ".svelte", ".js")
#: What is added to a name in an import to find its file, in the order it is tried.
ENDS = ["", ".ts", ".svelte", ".svelte.ts", ".js", "/index.ts"]
#: What tells how things were, or is not ours: never mended.
HISTORY = ("docs/old/", "docs/adr/", "docs/archive/", "docs/brief.md", "PLAN.md", "packaging/", "crates/krilla/")
#: Of the plans, only these say how things are.
LIVING_PLANS = {
    "docs/plans/the-rest-of-the-program.md",
    "docs/plans/working-with-the-pages.md",
    "docs/plans/references-and-files.md",
    "docs/plans/page-engine-doubts.md",
}
SAID_IN = (".ts", ".svelte", ".js", ".mjs", ".css", ".rs", ".md", ".py", ".sh", ".ftl", ".toml", ".yml", ".json", ".html")

#: A path in quotes, as an import, a mock or a worker names a file.
QUOTED = re.compile(r"""(['"`])((?:\$lib|\.\.?|/src)/[^'"`\n$*{}?]+)(\?[a-z&]+)?\1""")
#: A file named by its whole path, wherever it is read from.
WHOLE = re.compile(r"src/lib/(?:[\w-]+/)*[\w-]+(?:\.[\w-]+)*\.(?:ts|svelte|css|png)(?![\w-])")
#: A file named in a comment, by its path or by its name alone.
NAMED = re.compile(r"(?<![\w$/.@-])((?:[\w-]+/)*[\w-]+(?:\.[\w-]+)*\.(?:ts|svelte|css|png))(?![\w/-])")
#: The same without its ending, which is only known for one where it is marked as code.
MARKED = re.compile(r"(?<=`)((?:\$lib/|src/lib/)?(?:[\w-]+/)+[\w-]+(?:\.svelte)?)(?=`)")
IMPORT = re.compile(r"""^([ \t]*)(import|export)(\s+type)?\s*\{([^{}]*)\}\s*from\s*(['"])([^'"\n]+)\5;[ \t]*\n""", re.M)


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as file:
        return file.read()


def write(path, text):
    with open(os.path.join(ROOT, path), "w", encoding="utf-8") as file:
        file.write(text)


def under(folder):
    out = []
    for at, _, names in os.walk(os.path.join(ROOT, folder)):
        out += [os.path.relpath(os.path.join(at, name), ROOT) for name in names]
    return sorted(out)


def stem(path):
    """What a file and its test have in common: `views` of `views.svelte.ts` and `views.test.ts`."""
    return re.sub(r"(\.svelte)?(\.test)?(\.svelte|\.ts|\.js)$", "", path)


def pairs_of(asked):
    """Every file that is moved with where it goes, those of a folder and the tests beside them among them."""
    window = under("src")
    there, out = set(window), {}
    for old, new in asked:
        old, new = (p if p.startswith("src/") else LIB + p for p in (old.rstrip("/"), new))
        if os.path.isdir(os.path.join(ROOT, old)):
            for path in window:
                if path.startswith(old + "/"):
                    out.setdefault(path, new.rstrip("/") + path[len(old) :])
            continue
        if old not in there:
            sys.exit(f"there is no {old}")
        if new.endswith("/"):
            new += os.path.basename(old)
        out[old] = new
    for old, new in list(out.items()):
        if ".test." in old or not old.endswith(CODE):
            continue
        for test in window:
            if ".test." in test and test not in out and stem(test) == stem(old):
                # A test that is as well that of a file which stays goes only with the one it is written for.
                name = os.path.basename(test).replace(os.path.basename(stem(old)), os.path.basename(stem(new)), 1)
                out[test] = os.path.join(os.path.dirname(new), name)
    for old, new in out.items():
        if new in there and new not in out:
            sys.exit(f"{new} is there already")
    if len(set(out.values())) < len(out):
        sys.exit("two files would go to the same place")
    return {old: new for old, new in out.items() if old != new}


def found(at, name, files):
    """The file that a name in quotes leads to, with what was added to it to find it; nothing where it is none."""
    if name.startswith("$lib/"):
        to = LIB + name[5:]
    elif name.startswith("/src/"):
        to = name[1:]
    else:
        to = os.path.normpath(os.path.join(os.path.dirname(at), name))
    for end in ENDS:
        if to + end in files:
            return to + end, end
    if to.endswith(".js") and to[:-3] + ".ts" in files:
        return to[:-3] + ".ts", None
    if not to.startswith("src/") and os.path.isfile(os.path.join(ROOT, to)):
        return to, ""
    return None


def first(path):
    """The folder under `src/lib/` that a file lies in; nothing for one outside it."""
    return path[len(LIB) :].split("/")[0] if path.startswith(LIB) else None


def written(at, to, name):
    """How a file is named in an import of another: near it by the way there, else by `$lib`."""
    if name.startswith("/src/"):
        return "/" + to
    if to.startswith(LIB) and first(at) != first(to) and (first(at) or name.startswith("$lib")):
        return "$lib/" + to[len(LIB) :]
    way = os.path.relpath(to, os.path.dirname(at))
    return way if way.startswith(".") else "./" + way


def mend_imports(old_at, new_at, text, moved, files):
    def one(m):
        quote, name, query = m[1], m[2], m[3] or ""
        led = found(old_at, name, files)
        if not led:
            return m[0]
        to, end = led
        if to not in moved and old_at == new_at:
            return m[0]
        new = moved.get(to, to)
        if old_at != new_at and name.startswith("$lib") and first(new_at) != first(new) and to == new:
            return m[0]
        way = written(new_at, new, name)
        if end is None:
            way = way[:-3] + ".js"
        elif end:
            way = way.removesuffix(end)
        return f"{quote}{way}{query}{quote}"

    return QUOTED.sub(one, text)


def mend_said(old_at, new_at, text, moved, files):
    """Files named in what is written, by their path or, beside them, by their name."""
    here, there = os.path.dirname(old_at), os.path.dirname(new_at)
    in_window = old_at.startswith("src/")

    def where(name):
        if name.startswith("src/"):
            return None
        if name.startswith("$lib/"):
            return (LIB + name[5:], "lib") if LIB + name[5:] in files else None
        if in_window:
            if os.path.normpath(os.path.join(here, name)) in files:
                return os.path.normpath(os.path.join(here, name)), "near"
            part = first(old_at)
            if part and f"{LIB}{part}/{name}" in files:
                return f"{LIB}{part}/{name}", "part"
        if "/" in name and LIB + name in files:
            return LIB + name, "of the window"
        return None

    def told(name):
        led = where(name)
        if not led:
            return None
        to, how = led
        new = moved.get(to, to)
        if how == "lib":
            return "$lib/" + new[len(LIB) :]
        if to == new and (old_at == new_at or how == "of the window"):
            return None
        if how != "of the window" and new.startswith(there + "/") and there.startswith("src/"):
            return new[len(there) + 1 :]
        if how == "part" and first(new) == first(new_at):
            return new[len(LIB + first(new)) + 1 :]
        return new[len(LIB) :] if new.startswith(LIB) else new

    text = WHOLE.sub(lambda m: moved.get(m[0], m[0]), text)
    text = NAMED.sub(lambda m: told(m[1]) or m[1], text)

    def without_end(m):
        for end in ENDS[1:4]:
            if new := told(m[1] + end):
                return new.removesuffix(end)
        return m[1]

    return MARKED.sub(without_end, text)


def said_in(leave):
    listed = subprocess.run(["git", "ls-files", "-co", "--exclude-standard"], cwd=ROOT, capture_output=True, text=True)
    for path in listed.stdout.split("\n"):
        if not path.endswith(SAID_IN) or path.startswith(HISTORY) or path.startswith(tuple(leave)):
            continue
        if path.startswith("docs/plans/") and path not in LIVING_PLANS:
            continue
        if path.startswith("scripts/move-files") or not os.path.isfile(os.path.join(ROOT, path)):
            continue
        yield path


def formatted(paths):
    paths = [p for p in paths if p.startswith("src/") and p.endswith((".ts", ".svelte", ".js", ".json"))]
    if paths:
        subprocess.run(["node_modules/.bin/prettier", "--write", "--log-level", "warn", *paths], cwd=ROOT, check=True)


def move(asked, leave, only_said):
    moved = pairs_of(asked) if not only_said else dict(asked)
    files = set(under("src")) | set(moved)
    texts = {}
    for path in sorted(set(said_in(leave)) | (set() if only_said else set(moved))):
        if path.endswith(SAID_IN):
            texts[path] = read(path)
    changed = []
    for old, text in texts.items():
        new_at, new = moved.get(old, old), text
        if old.startswith("src/") and not only_said:
            new = mend_imports(old, new_at, new, moved, files)
        new = mend_said(old, new_at, new, moved, files)
        if new != text or new_at != old:
            changed.append((old, new_at, new))
    if not only_said:
        for old, new in moved.items():
            os.makedirs(os.path.join(ROOT, os.path.dirname(new)), exist_ok=True)
            os.rename(os.path.join(ROOT, old), os.path.join(ROOT, new))
        for old in moved:
            folder = os.path.join(ROOT, os.path.dirname(old))
            while os.path.isdir(folder) and not os.listdir(folder):
                os.rmdir(folder)
                folder = os.path.dirname(folder)
    for _, new_at, text in changed:
        write(new_at, text)
    formatted([new_at for _, new_at, _ in changed])
    if only_said:
        return print(f"{len(changed)} files changed")
    for old, new in moved.items():
        print(f"{old} -> {new}")
    print(f"{len(moved)} files moved, {len(changed)} changed")


def names(old, new, wanted):
    old, new = (p if p.startswith("src/") else LIB + p for p in (old, new))
    files, wanted, changed = set(under("src")), set(wanted), []
    for path in files:
        if not path.endswith(CODE) or path == new:
            continue
        text = read(path)

        def one(m):
            space, verb, types, inner, quote, name = m[1], m[2], m[3] or "", m[4], m[5], m[6]
            led = found(path, name, files) if name.startswith(("$lib/", ".", "/src/")) else None
            if not led or led[0] != old:
                return m[0]
            each = [one.strip() for one in inner.split(",") if one.strip()]
            goes = [one for one in each if re.sub(r"^type\s+", "", one).split(" as ")[0].strip() in wanted]
            if not goes:
                return m[0]
            stays = [one for one in each if one not in goes]
            end = next(end for end in [".ts", ".js", ""] if new.endswith(end))
            way = written(path, new, name).removesuffix(end)

            def line(some, to):
                # Where only types are left, nothing is to be loaded for them.
                alone = not types and all(one.startswith("type ") for one in some)
                some = [one.removeprefix("type ").strip() for one in some] if alone else some
                return f"{space}{verb}{' type' if alone else types} {{ {', '.join(some)} }} from {quote}{to}{quote};\n"

            return (line(stays, name) if stays else "") + line(goes, way)

        mended = merged(path, IMPORT.sub(one, text), new, files)
        if mended != text:
            write(path, mended)
            changed.append(path)
        for m in QUOTED.finditer(mended):
            before = mended[max(0, m.start() - 40) : m.start()]
            if re.search(r"(mock|importActual|import)\(\s*$", before) and (found(path, m[2], files) or [None])[0] == old:
                print(f"look at {path}: it mocks or loads {m[2]} by itself")
    formatted(changed)
    print(f"{len(changed)} files import {', '.join(sorted(wanted))} from {new}")


def merged(path, text, new, files):
    """Two imports of the same file of the same kind, made one."""
    seen, out, last = {}, [], 0
    for m in IMPORT.finditer(text):
        led = found(path, m[6], files) if m[6].startswith(("$lib/", ".", "/src/")) else None
        if m[2] != "import" or not led or led[0] != new:
            continue
        kind = bool(m[3])
        if kind not in seen:
            seen[kind] = [m, [m[4].strip().rstrip(",")]]
        else:
            seen[kind][1].append(m[4].strip().rstrip(","))
            out.append(m)
    if not out:
        return text
    for m in reversed(out):
        text = text[: m.start()] + text[m.end() :]
    for m, inner in seen.values():
        whole = m[0].replace(m[4], f" {', '.join(inner)} ", 1)
        text = text.replace(m[0], whole, 1)
    return text


def main(args):
    leave, only_said = [], False
    while args and args[0] in ("--leave", "--only-said"):
        if args.pop(0) == "--leave":
            leave.append(args.pop(0).rstrip("/") + "/")
        else:
            only_said = True
    if len(args) > 3 and args[0] == "--names":
        return names(args[1], args[2], [name for some in args[3:] for name in some.split(",") if name])
    if len(args) == 2 and args[0] == "--list":
        with open(args[1], encoding="utf-8") as file:
            asked = [line.split() for line in file if line.strip() and not line.startswith("#")]
    else:
        asked = list(zip(args[::2], args[1::2]))
    if not asked or len(args) % 2 or any(len(one) != 2 for one in asked):
        sys.exit(__doc__)
    if only_said:
        asked = [tuple(p if p.startswith("src/") else LIB + p for p in one) for one in asked]
    move(asked, leave, only_said)


if __name__ == "__main__":
    main(sys.argv[1:])
