"""Writes resources/templates/poster.json: the poster, its pages worked out for each size and for lying or upright."""

import json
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


def r(x):
    return round(x, 2)


def text_size(w, h):
    """The size of the text, by the paper: 24 points on A3, and as the paper is larger or smaller."""
    a3 = (297 * MM) * (420 * MM)
    return (w * h / a3) ** 0.5 * 24


def pages(w, h):
    """The designs of the pages of a poster of this size upright: upright and lying, and of what has no room."""
    s = text_size(w, h) / 24
    m = r(15 * MM * s)
    gap = r(24 * s)
    # Upright: the picture over the upper half, to the edges; the title, what it is, and a band at the foot.
    up_picture = h * 0.5
    up_title = (up_picture + 20 * s, 236 * s)
    up_what = (up_title[0] + up_title[1] + 12 * s, 126 * s)
    band = h - 186 * s
    half = (w - 2 * m - gap) / 2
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
                "carries": "picture",
                "from": "page",
                "top": -PAST,
                "inner": -PAST,
                "outer": -PAST,
                "height": r(up_picture + PAST),
                "empty": True,
                "ground": "@field",
                "order": -2,
            },
            "title": {
                "carries": {"words": "{title}"},
                "from": "page",
                "top": r(up_title[0]),
                "inner": m,
                "outer": m,
                "height": r(up_title[1]),
                "shrink": 0.08,
                "stands": "end",
                "style": "@title",
            },
            "text": {
                "from": "page",
                "top": r(up_what[0]),
                "inner": m,
                "outer": m,
                "height": r(up_what[1]),
                "shrink": 0.5,
            },
            "band": {
                "carries": "nothing",
                "from": "page",
                "top": r(band),
                "foot": -PAST,
                "inner": -PAST,
                "outer": -PAST,
                "ground": "@band",
                "order": -1,
            },
            "when": {
                "carries": {"part": "when"},
                "from": "page",
                "top": r(band + 22 * s),
                "inner": m,
                "width": r(half),
                "height": r(100 * s),
                "shrink": 0.5,
                "style": "@when",
            },
            "where": {
                "carries": {"part": "where"},
                "from": "page",
                "top": r(band + 22 * s),
                "outer": m,
                "width": r(half),
                "height": r(100 * s),
                "shrink": 0.5,
                "style": "@when",
            },
            "details": {
                "carries": {"part": "details"},
                "from": "page",
                "foot": r(m * 0.8),
                "inner": m,
                "outer": m,
                "height": r(36 * s),
                "shrink": 0.6,
                "stands": "end",
                "style": "@details",
            },
        },
    }
    # Lying: the picture over the left half, to the edges, and the rest at the right.
    lw, lh = h, w
    left = lw * 0.5
    col = (left + m, lw - m)
    colw = col[1] - col[0]
    lhalf = (colw - gap) / 2
    lband = lh - 224 * s
    lying = {
        "width": r(lw),
        "height": r(lh),
        "boxes": {
            "number": None,
            "picture": {
                "carries": "picture",
                "from": "page",
                "top": -PAST,
                "foot": -PAST,
                "inner": -PAST,
                "width": r(left + PAST),
                "outer": None,
                "height": None,
                "empty": True,
                "ground": "@field",
                "order": -2,
            },
            "title": {
                "carries": {"words": "{title}"},
                "from": "page",
                "top": m,
                "inner": r(col[0]),
                "outer": m,
                "height": r(230 * s),
                "shrink": 0.08,
                "stands": "end",
                "style": "@title",
            },
            "text": {
                "from": "page",
                "top": r(m + 230 * s + 14 * s),
                "inner": r(col[0]),
                "outer": m,
                "height": r(lband - (m + 244 * s) - 16 * s),
                "shrink": 0.5,
            },
            "band": {
                "carries": "nothing",
                "from": "page",
                "top": r(lband),
                "foot": -PAST,
                "inner": r(left),
                "outer": -PAST,
                "ground": "@band",
                "order": -1,
            },
            "when": {
                "carries": {"part": "when"},
                "from": "page",
                "top": r(lband + 22 * s),
                "inner": r(col[0]),
                "width": r(lhalf),
                "height": r(126 * s),
                "shrink": 0.5,
                "style": "@when",
            },
            "where": {
                "carries": {"part": "where"},
                "from": "page",
                "top": r(lband + 22 * s),
                "outer": m,
                "width": r(lhalf),
                "height": r(126 * s),
                "shrink": 0.5,
                "style": "@when",
            },
            "details": {
                "carries": {"part": "details"},
                "from": "page",
                "foot": r(m * 0.8),
                "inner": r(col[0]),
                "outer": m,
                "height": r(36 * s),
                "shrink": 0.6,
                "stands": "end",
                "style": "@details",
            },
        },
    }
    # Nothing goes on from a poster: the pages after it have no box for its text, which is so made smaller where it has
    # too little room, and what has none even so stands past the foot of its box, which says it is full.
    more = {"boxes": {name: None for name in ["picture", "title", "text", "band", "when", "where", "details"]}}
    more_lying = {"width": r(lw), "height": r(lh), **more}
    return {"text": upright, "lying": lying, "more": more, "more-lying": more_lying}, s


def geometry(w, h):
    """What a size says: the pages, and the size of the text."""
    designs, s = pages(w, h)
    size = r(24 * s)
    return {
        "pages": designs,
        "styles": {"text": {"size": size, "lineSpacing": r(size * 1.25)}},
    }


def styles():
    return {
        "text": {
            "font": "@text",
            "size": 24,
            "lineSpacing": 30,
            "indentFirst": 0,
            "align": "start",
            "hyphenate": False,
            "between": 6,
        },
        "heading": {"scale": 1, "lineScale": 1, "weight": 700, "before": 12, "after": 2, "begins": "text"},
        "heading-1": {"scale": 1, "lineScale": 1, "before": 12, "after": 2, "begins": "text", "numbered": False},
        "figure": {"before": 6, "after": 6},
    }


def design():
    w, h = SIZES["a3"]
    g = geometry(w, h)
    g["single"] = True
    g["fonts"] = {"text": "Inter", "heading": "Inter", "title": "Inter"}
    g["colours"] = colours("blue")
    g["divisions"] = [
        {"name": "when", "said": True},
        {"name": "where", "said": True},
        {"name": "details", "said": True},
    ]
    g["parts"] = {
        "when": {"named": False},
        "where": {"named": False},
        "details": {"named": False},
    }
    g["uses"] = {"all": {"page": "text", "then": ["more"]}}
    st = styles()
    st["text"]["size"] = g["styles"]["text"]["size"]
    st["text"]["lineSpacing"] = g["styles"]["text"]["lineSpacing"]
    g["styles"] = st
    return g


COLOURS = {"blue": "#2b4a6f", "red": "#b23a2e", "green": "#2f6b4f", "black": "#1d1d1b"}


def colours(name):
    """The colour of the band and of the ground where there is no picture; the title is in black on white."""
    return {"ink": "#1d1d1b", "field": COLOURS[name], "band": COLOURS[name], "on-band": "#ffffff", "title": "#1d1d1b"}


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


def boxed_styles(d):
    """Box styles are said once each, here, and put into every box that names them."""
    look = {
        "@title": {
            "font": "@title",
            "weight": 800,
            "scale": 10,
            "lineScale": 7.4,
            "tracking": -0.02,
            "colour": "@title",
            "align": "start",
            "hyphenate": False,
        },
        "@when": {
            "weight": 700,
            "scale": 1.5,
            "lineScale": 1.4,
            "colour": "@on-band",
            "align": "start",
            "hyphenate": False,
            "between": 0,
        },
        "@details": {"scale": 0.6, "lineScale": 0.6, "colour": "@on-band", "align": "start", "between": 0},
    }

    def walk(v):
        if isinstance(v, dict):
            return {k: (look[x] if k == "style" and isinstance(x, str) else walk(x)) for k, x in v.items()}
        if isinstance(v, list):
            return [walk(x) for x in v]
        return v

    return walk(d)


def template():
    d = boxed_styles(design())
    size_options = []
    for name in ["a3", "a4", "a2", "tabloid", "letter"]:
        w, h = SIZES[name]
        size_options.append({"id": name, "design": boxed_styles(geometry(w, h))})
    return {
        "id": "poster",
        "name": "Poster",
        "group": "other",
        "source": {
            "name": "A poster, to be read from afar",
            "url": "",
            "checked": "2026-12-15",
            "confidence": "medium",
            "notes": "One sheet: the title of the document as large as it has room for, the first picture over the upper half to the edges of the paper, the document's own text under the title, made smaller where it has too little room, and in a band at the foot the parts When, Where and Details, each in a box of its own. Its size, and whether it lies, are choices; an A-size printed larger keeps its proportions.",
        },
        "basedOn": "plain",
        "style": "chicago-notes-bibliography",
        "design": d,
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
