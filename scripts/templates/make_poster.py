"""Writes resources/templates/poster.json: the poster, its pages worked out for each size and for lying or upright.

Only what the window can say (typesetting anew, step 29): sizes in points, as the window says them, but those of the
names in the text, which are a part of its size and follow it; a box that waits for an image and three that wait for an element, which the writer fills by dragging an image
or an element into each; nothing said of a style that the window cannot reach."""

import sys

MM = 72 / 25.4

# The sizes, in points, upright.
SIZES = {
    "a3": (297 * MM, 420 * MM),
    "a4": (210 * MM, 297 * MM),
    "a2": (420 * MM, 594 * MM),
    "tabloid": (792.0, 1224.0),
    "letter": (612.0, 792.0),
}
PAST = 9
# Of the boxes that wait for an element, how many stand side by side.
WAITING = 3


def r(x):
    return round(x, 2)


def scale(w, h):
    """How much larger or smaller than on A3 everything is, by the paper."""
    a3 = (297 * MM) * (420 * MM)
    return (w * h / a3) ** 0.5


def looks(s):
    """The sizes of the letters on a poster of so large a paper: the text 24 points on A3."""
    text = r(24 * s)
    return {
        "text": (text, r(30 * s)),
        "title": (r(240 * s), r(222 * s)),
    }


def title_box(place, s):
    """How heavy it is the choice of a font says, and no size: else a size that is chosen after it would take that back."""
    size, spacing = looks(s)["title"]
    return {
        "carries": {"element": "title"}, "same": True, "textStyle": "running",
        "from": "page",
        **place,
        "shrink": 0.08,
        "stands": "end",
        "style": {
            "font": "@title",
            "size": size,
            "lineSpacing": spacing,
            "tracking": -0.02,
            "colour": "@accent",
            "align": "start",
            "hyphenate": False,
        },
    }


def waiting(place):
    """A box that waits for an element, which the writer drags into it."""
    return {"carries": {"element": ""}, "heading": True, "from": "page", **place, "shrink": 0.5, "stands": "start"}


def pages(w, h):
    """The designs of the pages of a poster of this size: upright and lying, and of what has no room."""
    s = scale(w, h)
    m = r(15 * MM * s)
    gap = r(24 * s)
    high = r(130 * s)
    # Upright: the picture over the upper half, to the edges; the title, the text, and three boxes at the foot.
    picture = h * 0.5
    title = (picture + 20 * s, 236 * s)
    text_top = title[0] + title[1] + 12 * s
    boxes_top = h - m - high
    wide = (w - 2 * m - (WAITING - 1) * gap) / WAITING
    upright = {
        "width": r(w),
        "height": r(h),
        "top": m,
        "foot": m,
        "inner": m,
        "outer": m,
        "past": PAST,
        "boxes": {
            "number": None,
            "picture": {
                "carries": {"figure": ""},
                "from": "page",
                "top": -PAST,
                "inner": -PAST,
                "outer": -PAST,
                "height": r(picture + PAST),
            },
            "title": title_box({"top": r(title[0]), "inner": m, "outer": m, "height": r(title[1])}, s),
            "text": {
                "from": "page",
                "top": r(text_top),
                "inner": m,
                "outer": m,
                "height": r(boxes_top - 16 * s - text_top),
                "shrink": 0.5,
            },
        },
    }
    for n in range(WAITING):
        upright["boxes"][f"element-{n + 1}"] = waiting(
            {"top": r(boxes_top), "inner": r(m + n * (wide + gap)), "width": r(wide), "height": high}
        )
    # Lying: the picture over the left half, to the edges, and the rest at the right.
    lw, lh = h, w
    left = lw * 0.5
    col = left + m
    colw = lw - m - col
    lwide = (colw - (WAITING - 1) * gap) / WAITING
    ltitle = 230 * s
    lboxes = lh - m - high
    lying = {
        "width": r(lw),
        "height": r(lh),
        "boxes": {
            "number": None,
            "picture": {
                "carries": {"figure": ""},
                "from": "page",
                "top": -PAST,
                "foot": -PAST,
                "inner": -PAST,
                "width": r(left + PAST),
                "outer": None,
                "height": None,
            },
            "title": title_box({"top": m, "inner": r(col), "outer": m, "height": r(ltitle)}, s),
            "text": {
                "from": "page",
                "top": r(m + ltitle + 14 * s),
                "inner": r(col),
                "outer": m,
                "height": r(lboxes - 16 * s - (m + ltitle + 14 * s)),
                "shrink": 0.5,
            },
        },
    }
    for n in range(WAITING):
        lying["boxes"][f"element-{n + 1}"] = waiting(
            {"top": r(lboxes), "inner": r(col + n * (lwide + gap)), "width": r(lwide), "height": high}
        )
    # Nothing goes on from a poster: the pages after it have no box for its text, which is so made smaller where it has
    # too little room, and what has none even so is told.
    gone = {name: None for name in upright["boxes"] if name != "number"}
    more = {"boxes": gone}
    more_lying = {"width": r(lw), "height": r(lh), "boxes": gone}
    return {"text": upright, "lying": lying, "more": more, "more-lying": more_lying}


def geometry(w, h):
    """What a size says: the pages, and the sizes of the letters."""
    s = scale(w, h)
    text = looks(s)["text"]
    return {
        "pages": pages(w, h),
        "styles": {
            "text": {"size": text[0], "lineSpacing": text[1]},
            "heading-section": {"before": r(12 * s), "after": r(4 * s)},
        },
    }


def design():
    w, h = SIZES["a3"]
    g = geometry(w, h)
    g["single"] = True
    g["fonts"] = {"text": "Inter", "heading": "Inter", "title": "Inter"}
    g["colours"] = colours("blue")
    g["uses"] = {"all": {"page": "text", "then": ["more"]}}
    g["styles"]["text"].update({"indentFirst": 0, "align": "start", "hyphenate": False, "between": 6})
    g["levels"] = ["section"]
    g["parts"] = {"section": {"numbered": "never"}}
    g["styles"]["heading-section"].update(
        {
            "scale": 1.25, "lineScale": 1.2,
            "font": "@heading", "weight": 700, "colour": "@accent", "align": "start", "hyphenate": False,
        }
    )
    g["styles"]["figure"] = {"before": 6, "after": 6}
    for name, page in fonts("inter")["pages"].items():
        style = g["pages"][name]["boxes"]["title"]["style"]
        style["weight"] = page["boxes"]["title"]["style"]["weight"]
    return g


COLOURS = {"blue": "#2b4a6f", "red": "#b23a2e", "green": "#2f6b4f", "black": "#1d1d1b"}


def colours(name):
    """The colour of the title and of the names; the text is black."""
    return {"accent": COLOURS[name]}


def fonts(name):
    """Inter in every weight, or Libertinus: the title in its Serif Display, the rest in its Sans."""
    if name == "inter":
        said = {"text": "Inter", "heading": "Inter", "title": "Inter"}
        weight = 800
    else:
        said = {"text": "Libertinus Sans", "heading": "Libertinus Sans", "title": "Libertinus Serif Display"}
        weight = 400
    title = {"style": {"weight": weight}}
    pages = {p: {"boxes": {"title": title}} for p in ["text", "lying"]}
    return {"fonts": said, "pages": pages}


def template():
    size_options = []
    for name in ["a3", "a4", "a2", "tabloid", "letter"]:
        w, h = SIZES[name]
        size_options.append({"id": name, "design": geometry(w, h)})
    return {
        "id": "poster",
        "name": "Poster",
        "group": "other",
        "source": {
            "name": "A poster, to be read from afar",
            "url": "",
            "checked": "2026-12-17",
            "confidence": "medium",
            "notes": "One sheet: the title of the document as large as it has room for, a frame for a picture over the upper half to the edges of the paper, the document's own text under the title, made smaller where it has too little room, and at the foot three boxes, each for an element that the writer drags into it, as when and where. A box left empty prints nothing. Its size, and whether it lies, are choices; an A-size printed larger keeps its proportions.",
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
            {"id": "page", "options": size_options},
            {
                "id": "lies",
                "options": [
                    {"id": "upright", "design": {"uses": {"all": {"page": "text", "then": ["more"]}}}},
                    {"id": "lying", "design": {"uses": {"all": {"page": "lying", "then": ["more-lying"]}}}},
                ],
            },
            {"id": "colours", "options": [{"id": c, "design": {"colours": colours(c)}} for c in COLOURS]},
            {"id": "font", "options": [{"id": f, "design": fonts(f)} for f in ["inter", "libertinus"]]},
        ],
        "contents": [{"part": "body"}],
        "kinds": [],
        "passageKinds": [],
        "kindKeys": {
            "1": "quote",
            "2": "line",
            "3": "item",
            "4": "numbered",
            "5": "code",
            "6": "epigraph",
            "7": "attribution",
        },
        "requirements": {"words": None, "abstractWords": None, "keywords": None, "anonymous": False, "note": ""},
        "outputs": [{"id": "document", "targets": ["pdf", "docx", "odt", "latex", "markdown", "html", "epub"]}],
    }


if __name__ == "__main__":
    from dump import dumps

    out = dumps(template()) + "\n"
    with open(sys.argv[1], "w") as f:
        f.write(out)
