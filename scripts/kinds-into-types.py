#!/usr/bin/env python3
"""Writes the kinds of paragraph and of words into the document types that come with the program.

  python3 scripts/kinds-into-types.py

What each type brings is said here, by the ids of the kinds (`BRINGS`), and what is said of each kind (`KINDS`). The types
are examples of what one may want to make, and this is the one place that says which kinds such an example has. In the file
of each type (`resources/templates/<id>.json`) it writes:

  design.kinds      every kind that the type has, also one that the type it is based on has: what it is called, what it is
                    based on, whether it stands in the menu of words, and where it is not printed or is kept as written
  design.ordinary   which of them is the ordinary one
  passageKinds      those that stand in the menu of paragraphs
  kindKeys          the keys that the file has, less those of kinds that the type does not have

What a kind is called is a word of the program, `@` and the name of the message in `locales/en/editor.ftl`. The points of
lists are what every text has, and no kinds of a type: no type says them, and they keep their keys.

The types that are made for a journal, a publisher or a style guide are not among these, and are left as they are. All else
in a file stays as it is written there, and nothing is changed where it is run again.
"""

import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TYPES = os.path.join(ROOT, "resources", "templates")

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(ROOT, "scripts", "templates"))
from dump import dumps  # noqa: E402

#: The kind of a paragraph where nothing else is said.
ORDINARY = "text"
#: The points of lists, which every text has.
POINTS = ("item", "numbered", "todo")

#: What is said of each kind, but for the menus that it stands in.
KINDS = {
    "text": {"name": "@editor-text"},
    "quote": {"name": "@editor-quotation"},
    "epigraph": {"name": "@editor-epigraph", "basedOn": "quote"},
    "attribution": {"name": "@editor-attribution", "basedOn": "quote"},
    "line": {"name": "@editor-verse"},
    "speaker": {"name": "@editor-speaker"},
    "direction": {"name": "@editor-direction"},
    "scene": {"name": "@editor-scene"},
    "action": {"name": "@editor-action"},
    "character": {"name": "@editor-character"},
    "dialogue": {"name": "@editor-dialogue"},
    "parenthetical": {"name": "@editor-parenthetical"},
    "transition": {"name": "@editor-transition"},
    "headword": {"name": "@editor-headword"},
    "gloss": {"name": "@editor-gloss"},
    "code": {"name": "@editor-code", "asWritten": True},
    "break": {"name": "@editor-break"},
    "draft": {"name": "@editor-draft", "printed": False},
    "foreign": {"name": "@editor-foreign"},
    "title": {"name": "@editor-title-of-work"},
    "term": {"name": "@editor-term"},
    "mention": {"name": "@editor-mention"},
}

#: The kinds of words that the types of one sort bring.
OF_STORIES = ("foreign", "title")
OF_STUDIES = ("foreign", "title", "term", "mention")

STUDY = (("quote", "code", "draft"), OF_STUDIES)
NOVEL = (("quote", "epigraph", "attribution", "break", "draft"), OF_STORIES)
MANUSCRIPT = (("quote", "break", "draft"), OF_STORIES)
NEWS = (("quote", "draft"), OF_STORIES)
NOTHING_MORE = ((), ())

#: What each type brings beside the ordinary kind: the kinds in the menu of paragraphs, and those in the menu of words.
BRINGS = {
    "plain": NOTHING_MORE,
    "article": STUDY,
    "paper": STUDY,
    "report": STUDY,
    "thesis": STUDY,
    "textbook": (("quote", "epigraph", "attribution", "headword", "gloss", "code", "draft"), OF_STUDIES),
    "book": (("quote", "epigraph", "attribution", "headword", "gloss", "draft"), OF_STUDIES),
    "non-fiction": (("quote", "epigraph", "attribution", "break", "code", "draft"), OF_STUDIES),
    "novel": NOVEL,
    "story-collection": NOVEL,
    "manuscript": MANUSCRIPT,
    "short-story": MANUSCRIPT,
    "novel-manuscript": MANUSCRIPT,
    "blog-post": (("quote", "code", "draft"), OF_STORIES),
    "magazine": NEWS,
    "news-article": NEWS,
    "poems": (("line", "draft"), ()),
    "play": (("line", "speaker", "direction", "draft"), ("speaker", "direction")),
    "screenplay": (
        ("scene", "action", "character", "dialogue", "parenthetical", "transition", "draft"),
        (),
    ),
    "letter": NOTHING_MORE,
    "leaflet": NOTHING_MORE,
    "poster": NOTHING_MORE,
    "presentation": NOTHING_MORE,
    "book-cover": NOTHING_MORE,
    "picture-book": NOTHING_MORE,
}


def said_of(kind, words):
    """What the design of a type says of a kind: also that it stands in the menu of words, where it does."""
    return {**KINDS[kind], **({"wordsMenu": True} if kind in words else {})}


def put(text, field, value, begins=r"\A\{", indent=2):
    """Sets a field of an object that is written over several lines, and puts it last where the object has none such.
    `begins` is a pattern of how the object begins, and `indent` that of its fields."""
    pad, end = " " * indent, f"\n{' ' * (indent - 2)}}}"
    begin = re.search(begins, text, re.M).end()
    close = text.index(end, begin)
    name = f"{pad}{json.dumps(field)}: "
    said = name + dumps(value, indent, len(name) - indent)
    # What a field says goes on until a line that has the next one, or that ends the object.
    field = re.compile(rf"\n{re.escape(name)}.*?(?=,\n{pad}\"|{re.escape(end)})", re.S)
    there = field.search(text, begin, close + len(end))
    if there:
        return f"{text[: there.start()]}\n{said}{text[there.end() :]}"
    return f"{text[:close]},\n{said}{text[close:]}"


def with_kinds(id, text):
    """The file of a type, with the kinds that it brings."""
    was = json.loads(text)
    paragraphs, words = BRINGS[id]
    paragraphs = [ORDINARY, *paragraphs]
    kinds = {kind: said_of(kind, words) for kind in dict.fromkeys([*paragraphs, *words])}
    keys = {digit: kind for digit, kind in was["kindKeys"].items() if kind in kinds or kind in POINTS}
    design = {**was["design"], "kinds": kinds, "ordinary": ORDINARY}
    wanted = {**was, "design": design, "passageKinds": paragraphs, "kindKeys": keys}
    for field, value in (("kinds", kinds), ("ordinary", ORDINARY)):
        text = put(text, field, value, begins=r'^  "design": \{', indent=4)
    for field, value in (("passageKinds", paragraphs), ("kindKeys", keys)):
        text = put(text, field, value)
    if json.loads(text) != wanted:
        sys.exit(f"{id}: the file is written otherwise than this script can change")
    return text


def main():
    for id in BRINGS:
        path = os.path.join(TYPES, f"{id}.json")
        with open(path, encoding="utf-8") as f:
            was = f.read()
        now = with_kinds(id, was)
        if now != was:
            with open(path, "w", encoding="utf-8") as f:
                f.write(now)
            print(id)


if __name__ == "__main__":
    main()
