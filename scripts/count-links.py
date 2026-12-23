#!/usr/bin/env python3
"""Counts how the parts of the program hang together.

A part is a folder or a file right under `crates/core/src/`, or a folder under
`src/lib/`. A part uses another where its code names it: `crate::pages::...` or
`super::` up to the same in Rust, an import in the window. Tests are left out.
What is reached in other ways, such as an event or a command, is not seen.

Nothing is written, and nothing but the source is read. Run anywhere:

  python3 scripts/count-links.py core      the parts of the core, their circles,
                                           and which links to cut to undo them
  python3 scripts/count-links.py window    the folders of the window, the circles
                                           of folders and of files, the order in
                                           which the fewest imports go the wrong
                                           way, and those that do, and how many
                                           files of each folder others reach into
  python3 scripts/count-links.py kinds     how many folders of the window name
                                           each kind of content
"""

import collections
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORE = os.path.join(ROOT, "crates/core/src")
WINDOW = os.path.join(ROOT, "src")
KINDS = ["note", "citation", "table", "figure", "formula", "verse", "crossref"]
IMPORT = re.compile(
    r"""(?:import|export)\s+(type\s+)?([^'";]*?)\s*from\s*['"]([^'"]+)['"]"""
    r"""|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]"""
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


def to_cut(links):
    """Links that undo every circle when they are cut: one at a time, the one that leaves the smallest circles, and of
    those the one that is named least. A rough way that finds a good list and not always the shortest."""
    left = {a: dict(b) for a, b in links.items()}
    cut = []
    while found := circles(left):
        largest, best = set(found[0]), None
        for a in sorted(largest):
            for b in sorted(left[a]):
                if b in largest:
                    times = left[a].pop(b)
                    size = sum(len(c) ** 2 for c in circles(left)) + times / 2
                    left[a][b] = times
                    best = min(best or (size, times, a, b), (size, times, a, b))
        _, times, a, b = best
        cut.append((a, b, times))
        del left[a][b]
    return cut


def in_layers(links):
    """The parts from top to bottom, so that few links go up: what nobody uses first and what uses nobody last, and then
    each part moved to where the fewest of its own go wrong, for as long as that helps. A good order and not always the
    best."""
    top, bottom, left = [], [], set(links)
    times = lambda a, b: links[a].get(b, 0)
    while left:
        ends = [(p, not any(times(p, q) for q in left - {p})) for p in sorted(left)]
        if last := next((p for p, uses_none in ends if uses_none), None):
            bottom.insert(0, last)
        elif last := next((p for p in sorted(left) if not any(times(q, p) for q in left - {p})), None):
            top.append(last)
        else:
            last = max(sorted(left), key=lambda p: sum(times(p, q) - times(q, p) for q in left))
            top.append(last)
        left.discard(last)
    order, better = top + bottom, True
    while better:
        better = False
        for part in list(order):
            others = [p for p in order if p != part]
            wrong = lambda n: sum(times(p, part) for p in others[n:]) + sum(times(part, p) for p in others[:n])
            best = min(range(len(order)), key=wrong)
            if wrong(best) < wrong(order.index(part)):
                order, better = others[:best] + [part] + others[best:], True
    return order


def table(lines, tests, links):
    for part, count in lines.most_common():
        used_by = sum(part in others for others in links.values())
        beside = f"{tests[part]:8} of tests" if tests else ""
        print(f"  {part:16}{count:8} lines{beside}   uses {len(links[part]):2}, used by {used_by:2}")


def core():
    lines, tests, links = collections.Counter(), collections.Counter(), collections.defaultdict(collections.Counter)
    parts = {name.removesuffix(".rs") for name in os.listdir(CORE)} - {"lib", "bin"}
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
        up = len(steps) - (steps[-1] == "mod")
        code = re.sub(r"//.*", "", code)
        for many, one in re.findall(r"\b(?:crate|" + "::".join(["super"] * up) + r")::(?:\{([^;]*?)\};|(\w+))", code):
            for name in re.findall(r"(?:^|,)\s*(\w+)", many) if many else [one]:
                if name in parts and name != part:
                    links[part][name] += 1
    print(f"{len(lines)} parts, {sum(lines.values())} lines, and {sum(tests.values())} of tests")
    table(lines, tests, links)
    print(f"\n{sum(len(b) for b in links.values())} links between parts")
    for circle in circles(links):
        print(f"a circle of {len(circle)}, {sum(lines[p] for p in circle)} lines: {', '.join(circle)}")
    cut = to_cut(links)
    print(f"\ncutting these {len(cut)} undoes the circles (how often each is named):")
    for a, b, times in cut:
        print(f"  {a} -> {b}: {times}")


def window_files():
    return {
        path: text
        for path, text in sources(WINDOW, (".ts", ".svelte", ".js"))
        if not re.search(r"\.(test|spec|d)\.", path)
    }


def folder(path):
    steps = path.split("/")
    if steps[0] != "lib":
        return "src/" + steps[0]
    return steps[1] if len(steps) > 2 else "lib/" + steps[1]


def window():
    files = window_files()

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
        lines[folder(path)] += text.count("\n")
        links[folder(path)] += collections.Counter()
        for only_type, _, *names in IMPORT.findall(text):
            if to := found(path, next(filter(None, names))):
                every[path].add(to)
                if not only_type:
                    running[path].add(to)
                if folder(to) != folder(path):
                    links[folder(path)][folder(to)] += 1
    print(f"{len(files)} files, {sum(lines.values())} lines, {len(lines)} folders")
    table(lines, None, links)
    for circle in circles(links):
        print(f"\na circle of {len(circle)} folders, {sum(lines[p] for p in circle)} lines")
    order = in_layers(links)
    up = [(links[a][b], a, b) for n, a in enumerate(order) for b in order[:n] if links[a][b]]
    print("\nfrom top to bottom, so that few imports go up:", ", ".join(order))
    print(f"\n{sum(n for n, _, _ in up)} imports go up all the same, between {len(up)} pairs of folders:")
    for n, a, b in sorted(up, key=lambda one: (-one[0], one[1:])):
        print(f"  {a} -> {b}: {n}")
    print("\ncircles of files, by the folders they lie in")
    for circle in circles(every):
        print(f"  {len(circle)}:", ", ".join(f"{a} {n}" for a, n in collections.Counter(map(folder, circle)).most_common()))
    print("the same without the imports of types alone:", ", ".join(str(len(c)) for c in circles(running)))
    print("\nfiles of a folder that others reach into")
    into = {to for path, tos in every.items() for to in tos if folder(to) != folder(path)}
    for part, _ in lines.most_common(12):
        own = [path for path in files if folder(path) == part]
        print(f"  {part:16}{sum(p in into for p in own):4} of {len(own)}")


def kinds():
    files = window_files()
    for kind in KINDS:
        named = {folder(p) for p, text in files.items() if p.startswith("lib/") and re.search(rf"\b{kind}", text, re.I)}
        print(f"  {kind:10} named in {len(named)} folders")


if __name__ == "__main__":
    sys.setrecursionlimit(100_000)
    ways = {"core": core, "window": window, "kinds": kinds}
    if len(sys.argv) != 2 or sys.argv[1] not in ways:
        sys.exit(__doc__)
    ways[sys.argv[1]]()
