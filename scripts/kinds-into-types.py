#!/usr/bin/env python3
"""Writes the kinds of paragraph and of words into the document types that come with the program.

  python3 scripts/kinds-into-types.py

What each type brings is said here, by the ids of the kinds (`BRINGS`), and what is said of each kind (`KINDS`). The types
are examples of what one may want to make, and this is the one place that says which kinds such an example has. In the file
of each type (`resources/templates/<id>.json`) it writes:

  design.kinds      every kind that the type has, also one that the type it is based on has: what it is called, what it is
                    based on, whether it stands in the menu of words, and where it is not printed or is kept as written
  design.ordinary   which of them is the ordinary one
  design.styles     how each of the kinds looks (`LOOKS`), with what the type says of it otherwise over that. A type that is
                    based on one that brings the kind has the look from there, and says what is otherwise and no more. What
                    is said of the look of a kind that the type does not have goes out
  passageKinds      those that stand in the menu of paragraphs
  kindKeys          the keys that the file has, less those of kinds that the type does not have

The plain design, which lies under all types, says nothing of any kind. How words that are marked as code look, which every
text can have, is said there by the same name as the kind *Code*: what such words have of a look (`OF_MARKED_WORDS`) is no
part of that kind, and stays where it is said.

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

#: How each kind looks, where the type says nothing otherwise: by the names of the styles, that of the kind and those that are
#: named from it. *Text* looks as the document does, and a draft note as what it stands in.
LOOKS = {
    "quote": {
        "quote": {
            **{"scale": 0.9048, "lineScale": 0.9286, "indentStart": 14, "indentEnd": 14, "indentFirst": 0},
            **{"before": 7, "after": 7, "between": 0},
        },
    },
    "epigraph": {"epigraph": {"based": "quote", "align": "start", "indentStart": 100, "indentEnd": 0, "after": 14}},
    "attribution": {
        "attribution": {"based": "quote", "align": "end"},
        "attribution-after-quote": {"between": 0},
        "attribution-after-epigraph": {"between": 0},
    },
    "line": {
        "line": {
            **{"align": "start", "hyphenate": False, "indentFirst": 0, "indentStart": 28, "indentHanging": 28},
            **{"linesApart": True, "before": 7, "after": 7, "between": 7},
        },
        "line-after-speaker": {"between": 2},
    },
    "speaker": {"speaker": {"based": "line", "caps": "small", "before": 7, "after": 2, "withNext": True}},
    "direction": {"direction": {"based": "line", "italic": True, "before": 3, "after": 3}},
    "scene": {
        "scene": {
            **{"align": "start", "hyphenate": False, "indentFirst": 0, "weight": 700, "caps": "upper"},
            **{"before": 21, "after": 14, "withNext": True},
        },
    },
    "action": {"action": {"align": "start", "indentFirst": 0, "before": 14, "after": 14}},
    "character": {
        "character": {
            **{"align": "start", "indentFirst": 0, "indentStart": 160, "caps": "upper", "before": 14},
            **{"withNext": True},
        },
    },
    "dialogue": {"dialogue": {"align": "start", "indentFirst": 0, "indentStart": 70, "indentEnd": 70}},
    "parenthetical": {
        "parenthetical": {
            **{"align": "start", "indentFirst": 0, "indentStart": 115, "indentEnd": 90, "withNext": True},
            **{"signBefore": "(", "signAfter": ")"},
        },
    },
    "transition": {"transition": {"align": "end", "indentFirst": 0, "caps": "upper", "before": 14, "after": 14}},
    "headword": {"headword": {"indentFirst": 0, "weight": 600, "before": 7, "withNext": True}},
    "gloss": {"gloss": {"indentFirst": 0, "indentStart": 28, "after": 7}},
    "code": {
        "code": {"align": "start", "indentFirst": 0, "lineScale": 0.8571, "before": 7, "after": 7, "between": 0},
    },
    "break": {
        "break": {
            **{"align": "middle", "indentFirst": 0, "sign": "* * *", "before": 14, "after": 14, "withNext": True},
        },
    },
    "foreign": {"foreign": {"italic": True}},
    "title": {"title": {"italic": True}},
    "term": {"term": {"italic": True}},
    "mention": {"mention": {"signBefore": "@quotation-mark", "signAfter": "@quotation-mark"}},
}

#: What of the style `code` is of words that are marked as code, and of no kind.
OF_MARKED_WORDS = ("font", "size", "scale", "hyphenate", "ligatures")

#: What a length is said by besides itself: a part of what it is laid over, which goes where the length is said.
PART_OF = {"size": "scale", "lineSpacing": "lineScale"}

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


def laid_over(under, said):
    """A style laid over another, as `laid_over` in `crates/pages/src/read/design.rs` has it of a whole design."""
    out = dict(under)
    for name, value in said.items():
        if isinstance(value, (int, float)) and PART_OF.get(name) not in said:
            out.pop(PART_OF.get(name), None)
        out[name] = value
    return out


def is_style_of(style, kind):
    """Whether a style is that of a kind or is named from it, as `isStyleOf` has it in `src/lib/project/model/`."""
    return re.fullmatch(rf"{re.escape(kind)}(-\d+|-done)?(-sign|-after-.+)?", style) is not None


def bases_of(id):
    """The types of `BRINGS` that a type is based on, but the plain one."""
    with open(os.path.join(TYPES, f"{id}.json"), encoding="utf-8") as f:
        base = json.load(f).get("basedOn")
    return [] if base in (None, "plain") else [base, *bases_of(base)]


def with_looks(id, kinds, styles):
    """The styles of a type with the looks of the kinds that it has, and none of kinds that it does not have."""
    out = {}
    for name, said in styles.items():
        of = [kind for kind in KINDS if kind != ORDINARY and is_style_of(name, kind)]
        if of and not any(kind in kinds for kind in of):
            said = {setting: value for setting, value in said.items() if name == "code" and setting in OF_MARKED_WORDS}
        if said:
            out[name] = said
    has_from_base = {kind for base in bases_of(id) for part in BRINGS[base] for kind in part}
    for kind in kinds:
        for name, look in LOOKS.get(kind, {}).items() if kind not in has_from_base else ():
            out[name] = laid_over(look, out.get(name, {}))
    return out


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
    styles = with_looks(id, kinds, was["design"].get("styles", {}))
    design = {**was["design"], "kinds": kinds, "ordinary": ORDINARY}
    of_design = [("kinds", kinds), ("ordinary", ORDINARY)]
    if styles or "styles" in design:
        design["styles"] = styles
        of_design.append(("styles", styles))
    wanted = {**was, "design": design, "passageKinds": paragraphs, "kindKeys": keys}
    for field, value in of_design:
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
