#!/usr/bin/env python3
"""Counts how the parts of the program hang together.

A part is a folder or a file right under `crates/core/src/`, or a folder under
`src/lib/`. They lie in layers, and use only what is under them: their order, from
top to bottom, stands in `crates/core/parts.json` and `src/parts.json`, with what
goes the other way all the same, and a test for each holds to it. A part uses
another where its code names it: `crate::pages::...` or `super::` up to the same in
Rust, an import in the window. Tests are left out. What is reached in other ways,
such as an event or a command, is not seen.

Run anywhere:

  python3 scripts/count-links.py core      the parts of the core, and what goes the
                                           wrong way
  python3 scripts/count-links.py window    the parts of the window, what goes the
                                           wrong way, how many files of each part
                                           are its doors, and the circles of files
  python3 scripts/count-links.py kinds     how many parts of the window name each
                                           kind of content

With `--write` after `core` or `window`, its list is mended by how things stand: what
no longer goes the wrong way is taken out, and what does so now is put in, with no
reason. Both are told. Nothing else is ever written.
"""

import collections
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORE = os.path.join(ROOT, "crates/core/src")
WINDOW = os.path.join(ROOT, "src")
LISTS = {"core": "crates/core/parts.json", "window": "src/parts.json"}
KINDS = ["note", "citation", "table", "figure", "formula", "verse", "crossref"]
IMPORT = re.compile(
    r"""(?:import|export)\s+(type\s+)?([^'";]*?)\s*from\s*['"]([^'"]+)['"]"""
    r"""|(?:import|new URL)\s*\(\s*['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]"""
)


def sources(root, ends):
    """Every source file under a folder that is not a test, with its text."""
    for folder, _, names in os.walk(root):
        for name in sorted(names):
            if name.endswith(ends):
                path = os.path.join(folder, name)
                with open(path, encoding="utf-8") as file:
                    yield os.path.relpath(path, root), file.read()


def circles(links):
    """The groups of things that can all be reached from one another (Tarjan's way), the largest first."""
    index, low, stack, on, out = {}, {}, [], set(), []

    def visit(v):
        index[v] = low[v] = len(index)
        stack.append(v)
        on.add(v)
        for w in links.get(v, ()):
            if w not in index:
                visit(w)
                low[v] = min(low[v], low[w])
            elif w in on:
                low[v] = min(low[v], index[w])
        if low[v] == index[v]:
            group = []
            while not group or group[-1] != v:
                group.append(stack.pop())
                on.discard(group[-1])
            if len(group) > 1:
                out.append(sorted(group))

    for v in list(links):
        if v not in index:
            visit(v)
    return sorted(out, key=len, reverse=True)


def listed(which):
    with open(os.path.join(ROOT, LISTS[which]), encoding="utf-8") as file:
        return json.load(file)


def told(which, said, wrong, doors=None):
    """Says what goes the wrong way and how it differs from the list, and mends the list where that is asked."""
    known = said["wrong"]
    new, gone = [one for one in sorted(wrong) if one not in known], [one for one in known if one not in wrong]
    print(f"\n{len(wrong)} go the wrong way:")
    for one in sorted(wrong):
        print(f"  {one}" + (f"   ({known[one]})" if known.get(one) else "   NOT IN THE LIST" if one in new else ""))
    for one in gone:
        print(f"  no longer: {one}")
    if "--write" not in sys.argv:
        return
    said["wrong"] = {one: known.get(one, "") for one in sorted(wrong)}
    if doors is not None:
        said["doors"] = doors
    with open(os.path.join(ROOT, LISTS[which]), "w", encoding="utf-8") as file:
        file.write(json.dumps(said, indent=2, ensure_ascii=False) + "\n")
    print(f"\n{LISTS[which]} is mended: {len(new)} more, {len(gone)} fewer")


def table(lines, tests, links):
    for part, count in lines.most_common():
        used_by = sum(part in others for others in links.values())
        beside = f"{tests[part]:8} of tests" if tests else ""
        print(f"  {part:16}{count:8} lines{beside}   uses {len(links[part]):2}, used by {used_by:2}")


def core():
    lines, tests, links = collections.Counter(), collections.Counter(), collections.defaultdict(collections.Counter)
    parts = {name.removesuffix(".rs") for name in os.listdir(CORE)} - {"lib", "bin", "testing", "parts_tests"}
    said, up = listed("core"), set()
    if missing := parts ^ set(said["order"]):
        sys.exit(f"in the list or in the core, and not in both: {', '.join(sorted(missing))}")
    at = {part: n for n, part in enumerate(said["order"])}
    for path, text in sources(CORE, ".rs"):
        steps = path.removesuffix(".rs").split("/")
        part, count = steps[0], text.count("\n")
        if "test" in path:
            tests[part] += count
            continue
        code = text.split("#[cfg(test)]\nmod tests {")[0]
        lines[part] += code.count("\n")
        tests[part] += count - code.count("\n")
        if part not in parts:
            continue
        links[part] += collections.Counter()
        root = "::".join(["super"] * (len(steps) - (steps[-1] == "mod")))
        code = re.sub(r"//.*", "", code)
        for m in re.finditer(rf"(?<![\w:])(?:crate|{root})::(?:(\w+)|\{{)", code):
            for name in [m[1]] if m[1] else outermost(code[m.end() :]):
                if name in parts and name != part:
                    links[part][name] += 1
                    if at[part] > at[name]:
                        up.add(f"{path} -> {name}")
    print(f"{len(lines)} parts, {sum(lines.values())} lines, and {sum(tests.values())} of tests")
    table(lines, tests, links)
    print(f"\n{sum(len(b) for b in links.values())} links between parts")
    for circle in circles(links):
        print(f"a circle of {len(circle)}, {sum(lines[p] for p in circle)} lines: {', '.join(circle)}")
    told("core", said, up)


def outermost(code):
    """The first name of each path in the braces of a `use`, of which `code` is what comes after the first brace."""
    out, depth, fresh = [], 0, True
    for word in re.finditer(r"\w+|[{},]", code):
        if word[0] == "{":
            depth += 1
        elif word[0] == "}":
            depth -= 1
            if depth < 0:
                break
        elif word[0] == ",":
            fresh = fresh or not depth
        elif fresh and not depth:
            out.append(word[0])
            fresh = False
    return out


def window_files():
    return {
        path: text
        for path, text in sources(WINDOW, (".ts", ".svelte", ".js"))
        if not re.search(r"\.(test|spec|d)\.|^test-", path)
    }


def short(path):
    """A file by its path under `src/lib/`; one of the start, which lies over it, by `../`."""
    return path[4:] if path.startswith("lib/") else "../" + path


def innermost(order):
    """What says which part a file belongs to: the innermost folder of it that is one."""
    parts = sorted(order, key=len, reverse=True)
    return lambda path: next((part for part in parts if short(path).startswith(part + "/")), short(path))


def window():
    files, said = window_files(), listed("window")
    part = innermost(said["order"])

    def found(path, name):
        if name.startswith("$lib/"):
            at = "lib/" + name[5:]
        elif name.startswith("."):
            at = os.path.normpath(os.path.join(os.path.dirname(path), name))
        else:
            return None
        ways = [at, at + ".ts", at + ".svelte", at + ".svelte.ts", at + ".js", at + "/index.ts"]
        return next((way for way in [*ways, re.sub(r"\.js$", ".ts", at)] if way in files), None)

    lines, links = collections.Counter(), collections.defaultdict(collections.Counter)
    every, running = {path: set() for path in files}, {path: set() for path in files}
    for path, text in files.items():
        lines[part(path)] += text.count("\n")
        links[part(path)] += collections.Counter()
        for only_type, _, *names in IMPORT.findall(text):
            if to := found(path, next(filter(None, names))):
                every[path].add(to)
                if not only_type:
                    running[path].add(to)
                if part(to) != part(path):
                    links[part(path)][part(to)] += 1
    print(f"{len(files)} files, {sum(lines.values())} lines, {len(lines)} parts")
    table(lines, None, links)
    if missing := set(lines) ^ set(said["order"]):
        sys.exit(f"in the list or in the window, and not in both: {', '.join(sorted(missing))}")
    print("\nfiles of a part that others use, which are its doors")
    doors = collections.defaultdict(list)
    for to in sorted({to for path, tos in every.items() for to in tos if part(to) != part(path)}):
        doors[part(to)].append(short(to)[len(part(to)) + 1 :])
    for one in said["order"]:
        print(f"  {one:20}{len(doors[one]):4} of {sum(part(path) == one for path in files)}")
    print("\ncircles of files, by the parts they lie in")
    for circle in circles(every):
        print(f"  {len(circle)}:", ", ".join(f"{a} {n}" for a, n in collections.Counter(map(part, circle)).most_common()))
    print("the same without the imports of types alone:", ", ".join(str(len(c)) for c in circles(running)))
    at = {one: n for n, one in enumerate(said["order"])}
    wrong = {
        f"{short(path)} -> {short(to)}" for path, tos in every.items() for to in tos if at[part(path)] > at[part(to)]
    }
    told("window", said, wrong, {one: doors[one] for one in said["order"] if doors[one]})


def kinds():
    files, part = window_files(), innermost(listed("window")["order"])
    for kind in KINDS:
        named = {part(p) for p, text in files.items() if p.startswith("lib/") and re.search(rf"\b{kind}", text, re.I)}
        print(f"  {kind:10} named in {len(named)} parts")


if __name__ == "__main__":
    sys.setrecursionlimit(100_000)
    ways = {"core": core, "window": window, "kinds": kinds}
    if len(sys.argv) < 2 or sys.argv[1] not in ways or sys.argv[2:] not in ([], ["--write"]):
        sys.exit(__doc__)
    ways[sys.argv[1]]()
