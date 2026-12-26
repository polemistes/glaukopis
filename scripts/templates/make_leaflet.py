"""Writes resources/templates/leaflet.json: a sheet lying, printed on both sides and folded, its pages worked out for
each paper and each way of folding it.

Only what the window can say (typesetting anew, step 29): sizes in points, but those of
the names in the text, which are a part of its size and follow it; a frame for an image
on the front, and boxes that wait for an element on the front, the back and the flap, which the writer fills by dragging
an element into each; nothing said of a style that the window cannot reach."""

import json
import sys

MM = 72 / 25.4
PAST = 9


def r(x):
    return round(x, 2)


# The papers, lying: width and height in points, and the panels of each fold from the left of the outside.
PAPERS = {
    "a4": (297 * MM, 210 * MM),
    "letter": (792.0, 612.0),
}


def panels(paper, fold):
    """The panels of the outside and the inside, each from the left. Folded in three, the panel that folds in is 3 mm
    (an eighth of an inch) narrower than the others, so that it lies flat."""
    w, _ = PAPERS[paper]
    if fold == "three":
        less = 3 * MM if paper == "a4" else 9.0
        wide = (w + less) / 3
        narrow = w - 2 * wide
        return [r(narrow), r(wide), r(wide)], [r(wide), r(wide), r(narrow)]
    if fold == "zigzag":
        third = w / 3
        return [r(third)] * 3, [r(third)] * 3
    half = w / 2
    return [r(half)] * 2, [r(half)] * 2


# Where each thing stands, by the fold: the panel of the outside or the inside, counted from 1 at the left.
PLACES = {
    # Outside: the flap, the back, the front; inside: the text through all three.
    "three": {"front": ("outside", 3), "back": ("outside", 2), "flap": ("outside", 1),
              "text": [("inside", 1), ("inside", 2), ("inside", 3)]},
    # The front at the left of one side and the back at the left of the other, as a zigzag folds; the text in the
    # four panels between.
    "zigzag": {"front": ("outside", 1), "back": ("inside", 1), "flap": None,
               "text": [("outside", 2), ("outside", 3), ("inside", 2), ("inside", 3)]},
    # The back at the left and the front at the right; the text through the two panels inside.
    "two": {"front": ("outside", 2), "back": ("outside", 1), "flap": None,
            "text": [("inside", 1), ("inside", 2)]},
}

M = {"top": 12 * MM, "foot": 12 * MM, "edge": 10 * MM, "fold": 6 * MM}


def sides(paper, fold):
    """The designs of the two sides of the sheet folded so."""
    w, h = PAPERS[paper]
    outside, inside = panels(paper, fold)
    places = PLACES[fold]
    boxes = {"outside": {}, "inside": {}}
    # The front: a frame for a picture to the edges of the paper and to the fold, the title under it, and a box for an
    # element.
    side, n = places["front"]
    picture_high = h * 0.56
    edge = {"outer": -PAST} if n == len(outside) else {"inner": -PAST} if n == 1 else {}
    folds_at = {"inner": 0} if n == len(outside) else {"outer": 0} if n == 1 else {"inner": 0, "outer": 0}
    boxes[side]["picture"] = {
        "carries": {"figure": ""}, "panel": n, "from": "page", "top": -PAST, "height": r(picture_high + PAST),
        **folds_at, **edge, "order": -1,
    }
    boxes[side]["title"] = {
        "carries": {"element": "title"}, "same": True, "textStyle": "running", "panel": n, "from": "page", "top": r(picture_high + 14),
        "inner": r(M["fold"] if n > 1 else M["edge"]), "outer": r(M["fold"] if n < len(outside) else M["edge"]),
        "height": 96, "shrink": 0.3, "stands": "end", "style": "@title",
    }
    boxes[side]["front"] = {
        "carries": {"element": ""}, "heading": True, "panel": n, "top": r(picture_high + 14 + 96 + 8 - M["top"]), "foot": 0,
        "shrink": 0.6, "style": "@front",
    }
    # The back: a box for an element at the foot of its panel, as who it is from and how they are reached.
    side, n = places["back"]
    boxes[side]["back"] = {"carries": {"element": ""}, "heading": True, "panel": n, "top": 0, "foot": 0, "stands": "end",
                           "style": "@back"}
    # The flap, which is seen when the front is opened: a box for an element.
    if places["flap"]:
        side, n = places["flap"]
        boxes[side]["flap"] = {"carries": {"element": ""}, "heading": True, "panel": n, "top": 0, "foot": 0, "style": "@flap"}
    # The text, panel by panel.
    for k, (side, n) in enumerate(places["text"]):
        name = "text" if k == 0 else f"text-{k + 1}"
        boxes[side][name] = {"carries": "text", "panel": n, "top": 0, "foot": 0, "textOrder": k + 1}
    for side in boxes.values():
        side.setdefault("text", None)
    return {
        f"outside-{fold}": {"width": r(w), "height": r(h), "panels": outside, "boxes": boxes["outside"]},
        f"inside-{fold}": {"width": r(w), "height": r(h), "panels": inside, "boxes": boxes["inside"]},
    }


def page_designs(paper):
    w, h = PAPERS[paper]
    out = {
        "text": {
            "width": r(w), "height": r(h), "top": r(M["top"]), "foot": r(M["foot"]), "inner": r(M["edge"]),
            "outer": r(M["edge"]), "fold": r(M["fold"]), "past": PAST, "boxes": {"number": None},
        }
    }
    for fold in PLACES:
        out.update(sides(paper, fold))
    return out


# The text is 10 points, 13.5 from line to line: the sizes in the boxes are said in points as the window says them.
LOOK = {
    "@title": {"font": "@heading", "weight": 700, "size": 34, "lineSpacing": 40.5, "colour": "@accent",
               "align": "start", "hyphenate": False},
    "@front": {"size": 13, "lineSpacing": 17.55, "align": "start", "hyphenate": False, "indentFirst": 0},
    "@back": {"size": 9, "lineSpacing": 12.15, "align": "start", "hyphenate": False, "indentFirst": 0, "between": 0},
    "@flap": {"align": "start", "indentFirst": 0, "between": 2},
}


COLOURS = {"blue": "#1f5a73", "red": "#a8362b", "green": "#2f6b4f", "black": "#1d1d1b"}


def colours(name):
    """The colour of the title and the names."""
    return {"accent": COLOURS[name]}


def styled(v):
    if isinstance(v, dict):
        return {k: (LOOK[x] if k == "style" and isinstance(x, str) else styled(x)) for k, x in v.items()}
    if isinstance(v, list):
        return [styled(x) for x in v]
    return v


def uses(fold):
    return {"all": {"page": f"outside-{fold}", "then": [f"inside-{fold}"]}}


def design():
    return styled({
        "single": True,
        "fonts": {"text": "Libertinus Serif", "heading": "Libertinus Sans"},
        "colours": colours("blue"),
        "pages": page_designs("a4"),
        "uses": uses("three"),
        "levels": ["section", "subsection"],
        "parts": {
            "section": {"numbered": "never"},
            "subsection": {"numbered": "never"},
        },
        "styles": {
            "text": {"size": 10, "lineSpacing": 13.5, "indentFirst": 10, "hyphenate": True},
            "heading-section": {"font": "@heading", "colour": "@accent", "scale": 1.4, "lineScale": 1.3,
                                "before": 16, "after": 6},
            "heading-subsection": {"font": "@heading", "colour": "@accent", "scale": 1.1, "lineScale": 1.1,
                                   "before": 10, "after": 3},
        },
    })


def template():
    return {
        "id": "leaflet",
        "name": "Leaflet",
        "group": "other",
        "source": {
            "name": "A leaflet: a sheet lying, printed on both sides and folded",
            "url": "",
            "checked": "2026-12-17",
            "confidence": "medium",
            "notes": "A sheet of A4 lying, printed on both sides and folded in three, the panel that folds in 3 mm narrower so that it lies flat. Outside, from the left: the flap that is seen when the front is opened, the back and the front (a frame for a picture to the edges, the title, and under it a box), each with a box that the writer drags an element into; inside, the text through the three panels. Folded as a zigzag the front and the back are at the left of each side and the text in the four panels between; folded in two, the back and the front outside and the text through the two panels inside. What has no box stands in the text.",
        },
        "basedOn": "plain",
        "style": "chicago-notes-bibliography",
        "design": design(),
        "elements": [
            {
                "id": "title",
                "name": "@title",
                "blocks": [{"kind": "paragraph", "content": [{"kind": "field", "says": "title"}]}],
            }
        ],
        "choices": [
            {"id": "folds", "options": [{"id": f, "design": {"uses": uses(f)}} for f in ["three", "zigzag", "two"]]},
            {"id": "page", "options": [{"id": p, "design": styled({"pages": page_designs(p)})} for p in PAPERS]},
            {"id": "colours", "options": [{"id": c, "design": {"colours": colours(c)}} for c in COLOURS]},
        ],
        "contents": [{"part": "body"}],
        "kinds": [],
        "passageKinds": [],
        "kindKeys": {"1": "quote", "2": "line", "3": "item", "4": "numbered", "5": "code", "6": "epigraph",
                     "7": "attribution"},
        "requirements": {"words": None, "abstractWords": None, "keywords": None, "anonymous": False, "note": ""},
        "outputs": [{"id": "document", "targets": ["pdf", "docx", "odt", "latex", "markdown", "html", "epub"]}],
    }


if __name__ == "__main__":
    with open(sys.argv[1], "w") as f:
        from dump import dumps
        f.write(dumps(template()) + "\n")
