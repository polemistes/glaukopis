// Made by the test `contract` in src-tauri/src/contract.rs: what the Rust side
// sends, as it sends it, typed as the interface declares it. The type check
// fails where the two differ. Not to be changed by hand: run the tests.

import type * as library from './library';
import type * as ocr from './ocr';
import type * as imported from './imported';
import type * as files from './files';
import type * as projects from './projects';
import type * as documents from './documents';
import type * as templates from './templates';
import type * as system from './system';
import type * as changes from './changes';
import type * as clipboard from './clipboard';
import type * as notebook from './notebook';
import type * as notewindow from './notewindow';
import type * as surfaces from './surfaces';
import type * as sources from './sources';
import type * as found from './found';
import type * as viewer from './viewer';
import type * as math from './math';
import type * as tables from './tables';
import type * as sharing from './sharing';
import type * as sync from './sync';
import type * as printing from './printing';
import type * as words from './words';
import type * as languages from './languages';
import type * as spelling from './spelling';
import type * as splitting from './splitting';
import type * as backend from './backend';

export const summary: library.Summary = {
  "added": "2026-01-01T00:00:00Z",
  "attachments": 1,
  "authors": "Nagy",
  "authorsSort": "nagy gregory",
  "container": "",
  "hasNote": true,
  "id": "00000000-0000-4000-8000-000000000000",
  "key": "nagy1979",
  "modified": "2026-01-01T00:00:00Z",
  "publisher": "Johns Hopkins",
  "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
  "title": "The Best of the Achaeans: Concepts of the Hero",
  "translators": "",
  "type": "book",
  "year": "1979",
  "yearNumber": 1979
};

export const reference: library.Reference = {
  "added": "2026-01-01T00:00:00Z",
  "attachments": [
    "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf"
  ],
  "collections": [
    "00000000-0000-4000-8000-000000000000"
  ],
  "fields": {
    "annotation": "Read again.",
    "date": "1979",
    "doi": "10.1/x",
    "isbn": "9780801823886",
    "keywords": "hero, epic",
    "location": "Baltimore",
    "publisher": "Johns Hopkins",
    "subtitle": "Concepts of the Hero",
    "title": "The Best of the Achaeans"
  },
  "files": [
    {
      "exists": true,
      "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
      "kind": "pdf",
      "name": "Nagy 1979 - The Best of the Achaeans.pdf",
      "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
      "size": 8
    }
  ],
  "id": "00000000-0000-4000-8000-000000000000",
  "key": "nagy1979",
  "modified": "2026-01-01T00:00:00Z",
  "names": {
    "author": [
      {
        "family": "Nagy",
        "given": "Gregory"
      }
    ],
    "editor": [
      {
        "family": "Else",
        "given": "Some"
      }
    ]
  },
  "summary": {
    "added": "2026-01-01T00:00:00Z",
    "attachments": 1,
    "authors": "Nagy",
    "authorsSort": "nagy gregory",
    "container": "",
    "hasNote": true,
    "id": "00000000-0000-4000-8000-000000000000",
    "key": "nagy1979",
    "modified": "2026-01-01T00:00:00Z",
    "publisher": "Johns Hopkins",
    "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
    "title": "The Best of the Achaeans: Concepts of the Hero",
    "translators": "",
    "type": "book",
    "year": "1979",
    "yearNumber": 1979
  },
  "type": "book"
};

export const listing: library.LibraryListing = {
  "collections": [
    {
      "created": "2026-01-01T00:00:00Z",
      "entries": [
        "00000000-0000-4000-8000-000000000000"
      ],
      "id": "00000000-0000-4000-8000-000000000000",
      "name": "Epic",
      "parent": null
    }
  ],
  "entries": [
    {
      "added": "2026-01-01T00:00:00Z",
      "attachments": 1,
      "authors": "Nagy",
      "authorsSort": "nagy gregory",
      "container": "",
      "hasNote": true,
      "id": "00000000-0000-4000-8000-000000000000",
      "key": "nagy1979",
      "modified": "2026-01-01T00:00:00Z",
      "publisher": "Johns Hopkins",
      "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
      "title": "The Best of the Achaeans: Concepts of the Hero",
      "translators": "",
      "type": "book",
      "year": "1979",
      "yearNumber": 1979
    },
    {
      "added": "2026-01-01T00:00:00Z",
      "attachments": 0,
      "authors": "Nagy",
      "authorsSort": "nagy gregory",
      "container": "",
      "hasNote": false,
      "id": "00000000-0000-4000-8000-000000000000",
      "key": "x",
      "modified": "2026-01-01T00:00:00Z",
      "publisher": "",
      "search": "gregory nagy the best of the achaeans  1979 x",
      "title": "The Best of the Achaeans",
      "translators": "",
      "type": "book",
      "year": "1979",
      "yearNumber": 1979
    }
  ],
  "file": "/data/data/library/library.bib",
  "warnings": []
};

export const looked: ocr.Looked = {
  "file": "porson.pdf",
  "firstWithoutText": null,
  "fonts": [
    "PorsonGreekSF"
  ],
  "locked": false,
  "outline": [],
  "pages": 1,
  "picture": false,
  "poor": 0,
  "resolution": null,
  "sample": {
    "lines": [
      ">\u0013θην \\πειλα9\u0013, %γ%λα\u0013α ψολοκομπ9αι\u0013,",
      "\\πεπυδ\\ρι\u0013α μ%θωνα, περιεκ%κκα\u0013α.",
      "ο<τοι μ\\ τ=ν Δ=μητρα, ε9 μ= %κφ\\γω",
      "%κ τ=\u0013δε τ=\u0013 γ=\u0013, ο%δ%ποτε βι\\\u0013ομαι."
    ],
    "page": "1",
    "translated": [
      "ἥσθην ἀπειλαῖς, ἐγέλασα ψολοκομπίαις,",
      "ἀπεπυδάρισα μόθωνα, περιεκόκκασα.",
      "οὔτοι μὰ τὴν Δήμητρα, εἰ μὴ ἐκφάγω",
      "ἐκ τῆσδε τῆς γῆς, οὐδέποτε βιώσομαι."
    ]
  },
  "schemes": [
    {
      "fonts": [
        "PorsonGreekSF"
      ],
      "pages": 1,
      "scheme": "greek-names"
    }
  ],
  "searchable": true,
  "title": null,
  "verdicts": [
    "sound"
  ],
  "withText": 1
};

export const tried: ocr.Tried = {
  "blocks": [
    {
      "height": 1300.25,
      "left": 90.5,
      "top": 120.0,
      "width": 950.0
    }
  ],
  "confidence": 68.75,
  "height": 1600,
  "label": "iii",
  "page": 3,
  "paragraphs": [
    [
      {
        "confidence": 96.0,
        "height": 30.5,
        "left": 90.5,
        "line": true,
        "text": "A",
        "top": 120.0,
        "width": 20.0
      },
      {
        "confidence": 41.5,
        "height": 30.5,
        "left": 120.0,
        "line": false,
        "text": "paragnaph",
        "top": 120.0,
        "width": 160.0
      },
      {
        "confidence": null,
        "height": 30.5,
        "left": 90.5,
        "line": true,
        "text": "read.",
        "top": 160.0,
        "width": 80.0
      }
    ]
  ],
  "png": "iVBORw0KGgo=",
  "poorly": true,
  "unsure": 1,
  "width": 1131,
  "words": 3
};

export const readDone: ocr.ReadDone = {
  "imported": {
    "abstract": null,
    "authors": [],
    "counts": {
      "cited": 0,
      "equations": 0,
      "figures": 0,
      "found": 0,
      "foundMade": 0,
      "notFound": 0,
      "notes": 0,
      "parts": 0,
      "tables": 0,
      "words": 2
    },
    "date": null,
    "file": "dot.png",
    "keywords": [],
    "kind": "Image",
    "language": null,
    "pictures": [],
    "remarks": [],
    "sections": [
      {
        "blocks": [
          {
            "content": [
              {
                "kind": "text",
                "marks": {},
                "text": "A line."
              }
            ],
            "indent": 0,
            "kind": "paragraph",
            "name": "text"
          }
        ],
        "heading": [],
        "level": 0
      }
    ],
    "structured": false,
    "styles": [],
    "subtitle": null,
    "title": [
      {
        "kind": "text",
        "marks": {},
        "text": "dot"
      }
    ]
  },
  "kept": "reading-1"
};

export const making: ocr.Making = {
  "pageMarks": true,
  "shape": true,
  "structure": "headings"
};

export const shapedImport: imported.Imported = {
  "abstract": null,
  "authors": [],
  "counts": {
    "cited": 0,
    "equations": 0,
    "figures": 0,
    "found": 0,
    "foundMade": 0,
    "notFound": 0,
    "notes": 0,
    "parts": 2,
    "tables": 0,
    "words": 338
  },
  "date": null,
  "file": "shape.pdf",
  "keywords": [],
  "kind": "PDF",
  "language": null,
  "pictures": [],
  "remarks": [],
  "sections": [
    {
      "blocks": [
        {
          "content": [
            {
              "kind": "refmark",
              "label": "1"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "Every page has a shape, whatever is written on it. This first paragraph is set in the body of the book, in the size most of its lines are in, and it runs on from one line to the next as prose does, filling the measure from the left edge to the right."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        },
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "A second paragraph begins further in, as many books begin their paragraphs, and goes on as the first one did, to the end of its last line, which may stop short of the right edge."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        },
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "Some words stand out in it: "
            },
            {
              "kind": "text",
              "marks": {
                "em": true
              },
              "text": "these are set in italics"
            },
            {
              "kind": "text",
              "marks": {},
              "text": ", and the rest are not."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        },
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "1. A note at the foot of the first page, in a smaller size."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "style:1"
        }
      ],
      "heading": [],
      "level": 0
    },
    {
      "blocks": [
        {
          "content": [
            {
              "kind": "refmark",
              "label": "2"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "The first line is short,"
            },
            {
              "kind": "break"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "and the second a little longer than it,"
            },
            {
              "kind": "break"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "the third shorter again,"
            },
            {
              "kind": "break"
            },
            {
              "kind": "linemark",
              "number": "4"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "and the fourth stands beside a number."
            },
            {
              "kind": "break"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "A fifth line follows"
            },
            {
              "kind": "break"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "with a sixth that is longer than the fifth was,"
            },
            {
              "kind": "break"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "a seventh,"
            },
            {
              "kind": "break"
            },
            {
              "kind": "linemark",
              "number": "8"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "and an eighth with a number beside it once more."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text",
          "numbering": "given",
          "side": "right"
        },
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "After the lines the prose goes on again, as it did before them, in the body of the book, from the left edge to the right, for a few lines more."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        },
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "2. A note at the foot of the second page, in a smaller size."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "style:1"
        },
        {
          "content": [
            {
              "kind": "refmark",
              "label": "3"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "Another page of prose stands here, so that the body is the size most lines are in, and so that what recurs at the head and at the foot of the pages is seen to recur. It runs on for some lines, as prose does."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        },
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "It has a second paragraph as well, which says nothing new, but says it at the length a paragraph has."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        },
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "3. A note at the foot of the third page, in a smaller size."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "style:1"
        }
      ],
      "heading": [
        {
          "kind": "text",
          "marks": {
            "strong": true
          },
          "text": "Lines That Keep Their Place"
        }
      ],
      "level": 1
    },
    {
      "blocks": [
        {
          "content": [
            {
              "kind": "refmark",
              "label": "4"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "The last page has a heading of the same size as the second page had, and prose under it, and nothing more than that, for a book of tests needs no more."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        },
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "4. A note at the foot of the fourth page, in a smaller size."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "style:1"
        }
      ],
      "heading": [
        {
          "kind": "text",
          "marks": {
            "strong": true
          },
          "text": "The Last Part"
        }
      ],
      "level": 1
    }
  ],
  "structured": true,
  "styles": [
    {
      "bold": false,
      "count": 4,
      "family": "LibertinusSerif",
      "id": 1,
      "indent": false,
      "italic": false,
      "kept": false,
      "pages": 4,
      "sample": "1. A note at the foot of the first page, in a smaller size.",
      "size": 0.7699999809265137
    }
  ],
  "subtitle": null,
  "title": [
    {
      "kind": "text",
      "marks": {
        "strong": true
      },
      "text": "The Measure of Things"
    }
  ]
};

export const pageText: ocr.PageTextView[] = [
  {
    "hasText": true,
    "label": "1",
    "lines": [
      ">\u0013θην \\πειλα9\u0013, %γ%λα\u0013α ψολοκομπ9αι\u0013,",
      "\\πεπυδ\\ρι\u0013α μ%θωνα, περιεκ%κκα\u0013α.",
      "ο<τοι μ\\ τ=ν Δ=μητρα, ε9 μ= %κφ\\γω",
      "%κ τ=\u0013δε τ=\u0013 γ=\u0013, ο%δ%ποτε βι\\\u0013ομαι."
    ],
    "number": 1,
    "translated": [
      "ἥσθην ἀπειλαῖς, ἐγέλασα ψολοκομπίαις,",
      "ἀπεπυδάρισα μόθωνα, περιεκόκκασα.",
      "οὔτοι μὰ τὴν Δήμητρα, εἰ μὴ ἐκφάγω",
      "ἐκ τῆσδε τῆς γῆς, οὐδέποτε βιώσομαι."
    ]
  }
];

export const filesListing: files.FilesListing = {
  "files": [
    {
      "added": "2026-01-01T00:00:00Z",
      "alt": "",
      "bookmarks": [],
      "exists": true,
      "folder": null,
      "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
      "height": null,
      "kind": "pdf",
      "madeFrom": null,
      "name": "Nagy 1979 - The Best of the Achaeans.pdf",
      "origin": null,
      "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
      "references": [
        {
          "added": "2026-01-01T00:00:00Z",
          "attachments": 1,
          "authors": "Nagy",
          "authorsSort": "nagy gregory",
          "container": "",
          "hasNote": true,
          "id": "00000000-0000-4000-8000-000000000000",
          "key": "nagy1979",
          "modified": "2026-01-01T00:00:00Z",
          "publisher": "Johns Hopkins",
          "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
          "title": "The Best of the Achaeans: Concepts of the Hero",
          "translators": "",
          "type": "book",
          "year": "1979",
          "yearNumber": 1979
        }
      ],
      "size": 8,
      "snippets": null,
      "width": null
    },
    {
      "added": "2026-01-01T00:00:00Z",
      "alt": "",
      "bookmarks": [
        {
          "at": 0.25,
          "id": "b1",
          "name": "The plate",
          "page": 1
        }
      ],
      "exists": true,
      "folder": "00000000-0000-4000-8000-000000000000",
      "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
      "height": 1,
      "kind": "picture",
      "madeFrom": null,
      "name": "plate.png",
      "origin": "/data/plate.png",
      "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
      "references": [],
      "size": 70,
      "snippets": null,
      "width": 1
    }
  ],
  "folders": [
    {
      "id": "00000000-0000-4000-8000-000000000000",
      "name": "Greek",
      "order": "000001"
    }
  ]
};

export const takenIn: files.TakenIn = {
  "files": [
    {
      "added": "2026-01-01T00:00:00Z",
      "alt": "",
      "bookmarks": [],
      "exists": true,
      "folder": "00000000-0000-4000-8000-000000000000",
      "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
      "height": 1,
      "kind": "picture",
      "madeFrom": null,
      "name": "plate.png",
      "origin": "/data/plate.png",
      "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
      "references": [],
      "size": 70,
      "snippets": null,
      "width": 1
    }
  ],
  "folders": 0,
  "problems": [],
  "same": []
};

export const exported: files.Exported = {
  "bib": "/data/exported/references.bib",
  "files": 2,
  "folders": 1,
  "problems": [],
  "stopped": false,
  "total": 2
};

export const proposal: files.Proposal[] = [
  {
    "found": [],
    "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
    "lookup": {
      "collections": [],
      "draft": {
        "fields": {
          "date": "2000",
          "journaltitle": "J",
          "title": "Another"
        },
        "key": "z",
        "names": {},
        "type": "article"
      },
      "files": [],
      "notes": [],
      "origin": "z, line 2"
    },
    "matches": [
      {
        "certainty": "probable",
        "gains": [],
        "id": "00000000-0000-4000-8000-000000000000",
        "reasons": [
          "name"
        ],
        "summary": {
          "authors": "Nagy",
          "container": "",
          "key": "nagy1979",
          "title": "The Best of the Achaeans: Concepts of the Hero",
          "type": "book",
          "year": "1979"
        }
      },
      {
        "certainty": "probable",
        "gains": [],
        "id": "00000000-0000-4000-8000-000000000000",
        "reasons": [
          "name"
        ],
        "summary": {
          "authors": "Nagy",
          "container": "",
          "key": "x",
          "title": "The Best of the Achaeans",
          "type": "book",
          "year": "1979"
        }
      }
    ],
    "name": "Nagy 1979 - The Best of the Achaeans.pdf",
    "named": {
      "families": [
        "Nagy"
      ],
      "title": "The Best of the Achaeans",
      "year": 1979
    },
    "notes": [
      "A remark."
    ],
    "read": {
      "number": null,
      "people": [
        "Nagy"
      ],
      "title": "The Best of the Achaeans",
      "year": 1979
    },
    "searched": null
  },
  {
    "found": [
      {
        "candidate": {
          "collections": [],
          "draft": {
            "fields": {
              "date": "2000",
              "journaltitle": "J",
              "title": "Another"
            },
            "key": "z",
            "names": {},
            "type": "article"
          },
          "files": [
            "/data/scan0001.pdf"
          ],
          "notes": [
            "The details are from Crossref."
          ],
          "origin": "scan0001.pdf"
        },
        "reasons": [
          "searched"
        ],
        "source": "Crossref",
        "summary": {
          "authors": "",
          "container": "J",
          "key": "z",
          "title": "Another",
          "type": "article",
          "year": "2000"
        }
      }
    ],
    "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
    "lookup": null,
    "matches": [],
    "name": "scan0001.pdf",
    "named": null,
    "notes": [],
    "read": {
      "number": "DOI 10.1000/unknown",
      "people": [
        "M. L. West"
      ],
      "title": "The Rise of the Greek Epic",
      "year": 1988
    },
    "searched": "Rise Greek Epic West 1988"
  }
];

export const importPlan: library.ImportPlan = {
  "items": [
    {
      "action": {
        "kind": "skip"
      },
      "candidate": {
        "collections": [],
        "draft": {
          "fields": {
            "date": "1979",
            "title": "The Best of the Achaeans"
          },
          "key": "y",
          "names": {
            "author": [
              {
                "family": "Nagy",
                "given": "Gregory"
              }
            ]
          },
          "type": "book"
        },
        "files": [],
        "notes": [],
        "origin": "y, line 1"
      },
      "matches": [
        {
          "certainty": "certain",
          "gains": [],
          "id": "00000000-0000-4000-8000-000000000000",
          "reasons": [
            "identical"
          ],
          "summary": {
            "authors": "Nagy",
            "container": "",
            "key": "nagy1979",
            "title": "The Best of the Achaeans: Concepts of the Hero",
            "type": "book",
            "year": "1979"
          }
        },
        {
          "certainty": "certain",
          "gains": [],
          "id": "00000000-0000-4000-8000-000000000000",
          "reasons": [
            "identical"
          ],
          "summary": {
            "authors": "Nagy",
            "container": "",
            "key": "x",
            "title": "The Best of the Achaeans",
            "type": "book",
            "year": "1979"
          }
        }
      ],
      "repeats": null,
      "summary": {
        "authors": "Nagy",
        "container": "",
        "key": "y",
        "title": "The Best of the Achaeans",
        "type": "book",
        "year": "1979"
      }
    },
    {
      "action": {
        "kind": "add"
      },
      "candidate": {
        "collections": [],
        "draft": {
          "fields": {
            "date": "2000",
            "journaltitle": "J",
            "title": "Another"
          },
          "key": "z",
          "names": {},
          "type": "article"
        },
        "files": [],
        "notes": [],
        "origin": "z, line 2"
      },
      "matches": [],
      "repeats": null,
      "summary": {
        "authors": "",
        "container": "J",
        "key": "z",
        "title": "Another",
        "type": "article",
        "year": "2000"
      }
    }
  ],
  "source": "pasted",
  "warnings": []
};

export const duplicates: library.DuplicateGroup[] = [
  {
    "certainty": "certain",
    "ids": [
      "00000000-0000-4000-8000-000000000000",
      "00000000-0000-4000-8000-000000000000"
    ],
    "reasons": [
      "identical"
    ]
  }
];

export const project: projects.ProjectInfo = {
  "cited": [
    "reference"
  ],
  "created": "2026-01-01T00:00:00Z",
  "description": "",
  "folder": "00000000-0000-4000-8000-000000000000",
  "id": "00000000-0000-4000-8000-000000000000",
  "maps": [
    {
      "elements": 3,
      "id": "map",
      "name": "Wrath"
    }
  ],
  "modified": "2026-01-01T00:00:00Z",
  "name": "Wrath",
  "pictures": [
    "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5"
  ],
  "references": 1,
  "sources": {
    "active": null,
    "tabs": []
  },
  "words": 12
};

export const folder: projects.Folder = {
  "id": "00000000-0000-4000-8000-000000000000",
  "name": "Epic",
  "order": "000002",
  "parent": "00000000-0000-4000-8000-000000000000"
};

export const tools: documents.ToolsInfo = {
  "latex": [
    "lualatex"
  ],
  "ocrLanguages": [],
  "pandoc": {
    "path": "/usr/bin/pandoc",
    "version": "3.10.2"
  },
  "pandocApi": [
    1,
    23,
    1
  ],
  "pdftoppm": null,
  "resources": "/resources",
  "tesseract": null
};

export const format: documents.DocumentFormat = {
  "bibliography": {
    "entrySpacing": "0pt",
    "hangingIndent": "1.27cm",
    "title": "Bibliography"
  },
  "equations": {
    "afterNumber": ")",
    "align": "center",
    "beforeNumber": "("
  },
  "figures": {
    "align": "center",
    "caption": {
      "align": "center",
      "lineSpacing": 1.0
    },
    "captionPosition": "below",
    "endTitle": "Figures",
    "label": "Figure",
    "labelBold": false,
    "labelItalic": false,
    "numbered": false,
    "placeholder": "[{} about here]",
    "placement": "in-text",
    "reference": "",
    "separator": ". ",
    "wrap": false
  },
  "font": {
    "family": "Times New Roman",
    "size": 12.0
  },
  "footer": {
    "alternate": false,
    "center": [
      {
        "kind": "page-number"
      }
    ],
    "firstPage": true,
    "left": [],
    "openers": true,
    "right": [],
    "separator": " · ",
    "shown": true
  },
  "header": {
    "alternate": false,
    "center": [],
    "firstPage": true,
    "left": [],
    "openers": true,
    "right": [],
    "separator": " · ",
    "shown": false
  },
  "headings": {
    "levels": [
      {
        "align": "left",
        "begins": "text",
        "bold": true,
        "case": "none",
        "counted": "under",
        "indent": false,
        "italic": false,
        "numbering": "as-above",
        "printed": true,
        "runIn": false,
        "size": 14.0,
        "spaceAfter": "12pt",
        "spaceBefore": "24pt"
      },
      {
        "align": "left",
        "begins": "text",
        "bold": true,
        "case": "none",
        "counted": "under",
        "indent": false,
        "italic": false,
        "numbering": "as-above",
        "printed": true,
        "runIn": false,
        "size": 12.0,
        "spaceAfter": "6pt",
        "spaceBefore": "18pt"
      },
      {
        "align": "left",
        "begins": "text",
        "bold": false,
        "case": "none",
        "counted": "under",
        "indent": false,
        "italic": true,
        "numbering": "as-above",
        "printed": true,
        "runIn": false,
        "size": 12.0,
        "spaceAfter": "6pt",
        "spaceBefore": "12pt"
      }
    ],
    "numbered": false
  },
  "id": "manuscript",
  "lineNumbers": false,
  "name": "Manuscript",
  "notes": {
    "kind": "footnotes",
    "lineSpacing": 1.0,
    "size": 10.0,
    "title": "Notes"
  },
  "page": {
    "arrangement": null,
    "eachElement": false,
    "height": "297mm",
    "marginBottom": "2.5cm",
    "marginLeft": "2.5cm",
    "marginRight": "2.5cm",
    "marginTop": "2.5cm",
    "numbering": "arabic",
    "restart": false,
    "size": "a4",
    "width": "210mm"
  },
  "quote": {
    "fromLines": null,
    "fromWords": null,
    "indentLeft": "1.27cm",
    "indentRight": "0pt",
    "italic": false,
    "lineSpacing": 0.0,
    "size": 0.0
  },
  "style": "chicago-notes-bibliography",
  "tables": {
    "align": "center",
    "caption": {
      "align": "center",
      "lineSpacing": 1.0
    },
    "captionPosition": "above",
    "endTitle": "Tables",
    "headerBold": false,
    "label": "Table",
    "labelBold": false,
    "labelItalic": false,
    "lineSpacing": 1.0,
    "numbered": false,
    "placeholder": "[{} about here]",
    "placement": "in-text",
    "reference": "",
    "rules": "horizontal",
    "separator": ". ",
    "size": 0.0,
    "wrap": false
  },
  "text": {
    "align": "left",
    "hyphenate": false,
    "indent": "1.27cm",
    "indentFirst": false,
    "indentStep": "0.6cm",
    "italics": "italic",
    "lineSpacing": 2.0,
    "refmarks": "raised",
    "spaceBetween": "0pt"
  },
  "title": {
    "abstractLabel": "Abstract",
    "align": "center",
    "anonymous": false,
    "bold": true,
    "case": "none",
    "italic": false,
    "keywordsLabel": "Keywords",
    "showAbstract": true,
    "showAffiliations": true,
    "showAuthors": true,
    "showDate": false,
    "showRoles": true,
    "size": 16.0
  },
  "verse": {
    "every": 5,
    "side": "left"
  }
};

export const arrangements: documents.Arrangement[] = [
  {
    "frame": {
      "flows": false,
      "holds": "heading-and-next",
      "item": null,
      "parts": [],
      "shares": [],
      "smallest": 0.5,
      "split": "across",
      "stands": "top",
      "tooMuch": "runs-on"
    },
    "gap": "0.5cm",
    "id": "text",
    "name": "",
    "wholePage": false
  },
  {
    "frame": {
      "flows": false,
      "holds": "next",
      "item": null,
      "parts": [
        {
          "flows": false,
          "holds": "heading",
          "item": null,
          "parts": [],
          "shares": [],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        },
        {
          "flows": true,
          "holds": "next",
          "item": null,
          "parts": [
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            },
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            }
          ],
          "shares": [
            1.0,
            1.0
          ],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        }
      ],
      "shares": [
        0.0,
        1.0
      ],
      "smallest": 0.5,
      "split": "down",
      "stands": "top",
      "tooMuch": "runs-on"
    },
    "gap": "0.5cm",
    "id": "two-columns",
    "name": "",
    "wholePage": false
  },
  {
    "frame": {
      "flows": false,
      "holds": "next",
      "item": null,
      "parts": [
        {
          "flows": false,
          "holds": "heading",
          "item": null,
          "parts": [],
          "shares": [],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        },
        {
          "flows": true,
          "holds": "next",
          "item": null,
          "parts": [
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            },
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            },
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            }
          ],
          "shares": [
            1.0,
            1.0,
            1.0
          ],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        }
      ],
      "shares": [
        0.0,
        1.0
      ],
      "smallest": 0.5,
      "split": "down",
      "stands": "top",
      "tooMuch": "runs-on"
    },
    "gap": "0.5cm",
    "id": "three-columns",
    "name": "",
    "wholePage": false
  },
  {
    "frame": {
      "flows": false,
      "holds": "next",
      "item": null,
      "parts": [
        {
          "flows": false,
          "holds": "heading",
          "item": null,
          "parts": [],
          "shares": [],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        },
        {
          "flows": false,
          "holds": "next",
          "item": null,
          "parts": [],
          "shares": [],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        }
      ],
      "shares": [
        0.0,
        1.0
      ],
      "smallest": 0.5,
      "split": "down",
      "stands": "top",
      "tooMuch": "runs-on"
    },
    "gap": "0.5cm",
    "id": "heading-over-one",
    "name": "",
    "wholePage": false
  },
  {
    "frame": {
      "flows": false,
      "holds": "next",
      "item": null,
      "parts": [
        {
          "flows": false,
          "holds": "heading",
          "item": null,
          "parts": [],
          "shares": [],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        },
        {
          "flows": false,
          "holds": "next",
          "item": null,
          "parts": [
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            },
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            }
          ],
          "shares": [
            1.0,
            1.0
          ],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        }
      ],
      "shares": [
        0.0,
        1.0
      ],
      "smallest": 0.5,
      "split": "down",
      "stands": "top",
      "tooMuch": "runs-on"
    },
    "gap": "0.5cm",
    "id": "heading-over-two",
    "name": "",
    "wholePage": false
  },
  {
    "frame": {
      "flows": false,
      "holds": "next",
      "item": null,
      "parts": [
        {
          "flows": false,
          "holds": "heading",
          "item": null,
          "parts": [],
          "shares": [],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        },
        {
          "flows": false,
          "holds": "next",
          "item": null,
          "parts": [
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            },
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            },
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            }
          ],
          "shares": [
            1.0,
            1.0,
            1.0
          ],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        }
      ],
      "shares": [
        0.0,
        1.0
      ],
      "smallest": 0.5,
      "split": "down",
      "stands": "top",
      "tooMuch": "runs-on"
    },
    "gap": "0.5cm",
    "id": "heading-over-three",
    "name": "",
    "wholePage": false
  },
  {
    "frame": {
      "flows": false,
      "holds": "next",
      "item": null,
      "parts": [
        {
          "flows": false,
          "holds": "heading",
          "item": null,
          "parts": [],
          "shares": [],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        },
        {
          "flows": false,
          "holds": "next",
          "item": null,
          "parts": [
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [
                {
                  "flows": false,
                  "holds": "next",
                  "item": null,
                  "parts": [],
                  "shares": [],
                  "smallest": 0.5,
                  "split": "across",
                  "stands": "top",
                  "tooMuch": "runs-on"
                },
                {
                  "flows": false,
                  "holds": "next",
                  "item": null,
                  "parts": [],
                  "shares": [],
                  "smallest": 0.5,
                  "split": "across",
                  "stands": "top",
                  "tooMuch": "runs-on"
                },
                {
                  "flows": false,
                  "holds": "next",
                  "item": null,
                  "parts": [],
                  "shares": [],
                  "smallest": 0.5,
                  "split": "across",
                  "stands": "top",
                  "tooMuch": "runs-on"
                }
              ],
              "shares": [
                1.0,
                1.0,
                1.0
              ],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            },
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [
                {
                  "flows": false,
                  "holds": "next",
                  "item": null,
                  "parts": [],
                  "shares": [],
                  "smallest": 0.5,
                  "split": "across",
                  "stands": "top",
                  "tooMuch": "runs-on"
                },
                {
                  "flows": false,
                  "holds": "next",
                  "item": null,
                  "parts": [],
                  "shares": [],
                  "smallest": 0.5,
                  "split": "across",
                  "stands": "top",
                  "tooMuch": "runs-on"
                },
                {
                  "flows": false,
                  "holds": "next",
                  "item": null,
                  "parts": [],
                  "shares": [],
                  "smallest": 0.5,
                  "split": "across",
                  "stands": "top",
                  "tooMuch": "runs-on"
                }
              ],
              "shares": [
                1.0,
                1.0,
                1.0
              ],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            }
          ],
          "shares": [
            1.0,
            1.0
          ],
          "smallest": 0.5,
          "split": "down",
          "stands": "top",
          "tooMuch": "runs-on"
        }
      ],
      "shares": [
        0.0,
        1.0
      ],
      "smallest": 0.5,
      "split": "down",
      "stands": "top",
      "tooMuch": "runs-on"
    },
    "gap": "0.5cm",
    "id": "heading-over-six",
    "name": "",
    "wholePage": false
  },
  {
    "frame": {
      "flows": false,
      "holds": "next",
      "item": null,
      "parts": [
        {
          "flows": false,
          "holds": "heading",
          "item": null,
          "parts": [],
          "shares": [],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        },
        {
          "flows": false,
          "holds": "next",
          "item": null,
          "parts": [
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            },
            {
              "flows": false,
              "holds": "next",
              "item": null,
              "parts": [],
              "shares": [],
              "smallest": 0.5,
              "split": "across",
              "stands": "top",
              "tooMuch": "runs-on"
            }
          ],
          "shares": [
            2.0,
            1.0
          ],
          "smallest": 0.5,
          "split": "across",
          "stands": "top",
          "tooMuch": "runs-on"
        }
      ],
      "shares": [
        0.0,
        1.0
      ],
      "smallest": 0.5,
      "split": "down",
      "stands": "top",
      "tooMuch": "runs-on"
    },
    "gap": "0.5cm",
    "id": "picture-beside-words",
    "name": "",
    "wholePage": false
  },
  {
    "frame": {
      "flows": false,
      "holds": "next",
      "item": null,
      "parts": [],
      "shares": [],
      "smallest": 0.5,
      "split": "across",
      "stands": "top",
      "tooMuch": "runs-on"
    },
    "gap": "0.5cm",
    "id": "whole-page",
    "name": "",
    "wholePage": true
  }
];

export const styles: documents.StyleSummary[] = [
  {
    "bibliography": true,
    "id": "american-chemical-society",
    "kind": "numeric",
    "own": false,
    "title": "ACS Guide 2026 revision"
  },
  {
    "bibliography": true,
    "id": "american-medical-association",
    "kind": "numeric",
    "own": false,
    "title": "AMA Manual of Style 11th edition"
  },
  {
    "bibliography": true,
    "id": "american-anthropological-association",
    "kind": "author-date",
    "own": false,
    "title": "American Anthropological Association"
  },
  {
    "bibliography": true,
    "id": "american-journal-of-archaeology",
    "kind": "note",
    "own": false,
    "title": "American Journal of Archaeology"
  },
  {
    "bibliography": true,
    "id": "american-physics-society",
    "kind": "numeric",
    "own": false,
    "title": "American Physical Society"
  },
  {
    "bibliography": true,
    "id": "apa",
    "kind": "author-date",
    "own": false,
    "title": "APA Style 7th edition"
  },
  {
    "bibliography": true,
    "id": "american-political-science-association",
    "kind": "author-date",
    "own": false,
    "title": "APSA Style Manual revised 2018 edition"
  },
  {
    "bibliography": true,
    "id": "american-sociological-association",
    "kind": "author-date",
    "own": false,
    "title": "ASA Style Guide 6th/7th edition"
  },
  {
    "bibliography": false,
    "id": "bluebook-law-review",
    "kind": "note",
    "own": false,
    "title": "Bluebook Law Review"
  },
  {
    "bibliography": true,
    "id": "cambridge-university-press-author-date",
    "kind": "author-date",
    "own": false,
    "title": "Cambridge University Press, CambridgeB (author-date)"
  },
  {
    "bibliography": true,
    "id": "cambridge-university-press-note",
    "kind": "note",
    "own": false,
    "title": "Cambridge University Press (note)"
  },
  {
    "bibliography": true,
    "id": "cell",
    "kind": "numeric",
    "own": false,
    "title": "Cell"
  },
  {
    "bibliography": true,
    "id": "chicago-author-date-17th-edition",
    "kind": "author-date",
    "own": false,
    "title": "Chicago Manual of Style 17th edition (author-date)"
  },
  {
    "bibliography": true,
    "id": "chicago-notes-bibliography-17th-edition",
    "kind": "note",
    "own": false,
    "title": "Chicago Manual of Style 17th edition (notes and bibliography)"
  },
  {
    "bibliography": true,
    "id": "chicago-author-date",
    "kind": "author-date",
    "own": false,
    "title": "Chicago Manual of Style 18th edition (author-date)"
  },
  {
    "bibliography": true,
    "id": "chicago-notes-bibliography",
    "kind": "note",
    "own": false,
    "title": "Chicago Manual of Style 18th edition (notes and bibliography)"
  },
  {
    "bibliography": true,
    "id": "chicago-shortened-notes-bibliography",
    "kind": "note",
    "own": false,
    "title": "Chicago Manual of Style 18th edition (shortened notes and bibliography)"
  },
  {
    "bibliography": true,
    "id": "harvard-cite-them-right",
    "kind": "author-date",
    "own": false,
    "title": "Cite Them Right 12th edition (author-date/Harvard)"
  },
  {
    "bibliography": true,
    "id": "din-1505-2",
    "kind": "author-date",
    "own": false,
    "title": "DIN 1505-2 (author-date, Deutsch) - standard superseded by ISO-690"
  },
  {
    "bibliography": true,
    "id": "elsevier-harvard",
    "kind": "author-date",
    "own": false,
    "title": "Elsevier (author-date/Harvard, with titles)"
  },
  {
    "bibliography": false,
    "id": "history-and-theory",
    "kind": "note",
    "own": false,
    "title": "History and Theory"
  },
  {
    "bibliography": true,
    "id": "ieee",
    "kind": "numeric",
    "own": false,
    "title": "IEEE Reference Guide version 11.29.2023"
  },
  {
    "bibliography": true,
    "id": "infoclio-de",
    "kind": "note",
    "own": false,
    "title": "infoclio.ch (Deutsch - Schweiz)"
  },
  {
    "bibliography": true,
    "id": "iso690-author-date-en",
    "kind": "author-date",
    "own": false,
    "title": "ISO-690 (author-date, English)"
  },
  {
    "bibliography": true,
    "id": "iso690-full-note-en",
    "kind": "note",
    "own": false,
    "title": "ISO-690 (full note, English)"
  },
  {
    "bibliography": true,
    "id": "iso690-numeric-en",
    "kind": "numeric",
    "own": false,
    "title": "ISO-690 (numeric, English)"
  },
  {
    "bibliography": true,
    "id": "mhra-author-date",
    "kind": "author-date",
    "own": false,
    "title": "MHRA Style Guide 4th edition (author-date)"
  },
  {
    "bibliography": true,
    "id": "mhra-notes",
    "kind": "note",
    "own": false,
    "title": "MHRA Style Guide 4th edition (notes)"
  },
  {
    "bibliography": true,
    "id": "mhra-shortened-notes",
    "kind": "note",
    "own": false,
    "title": "MHRA Style Guide 4th edition (shortened notes)"
  },
  {
    "bibliography": true,
    "id": "modern-language-association",
    "kind": "author",
    "own": false,
    "title": "MLA Handbook 9th edition (in-text citations)"
  },
  {
    "bibliography": true,
    "id": "nature",
    "kind": "numeric",
    "own": false,
    "title": "Nature"
  },
  {
    "bibliography": true,
    "id": "new-harts-rules-author-date",
    "kind": "author-date",
    "own": false,
    "title": "New Hart's Rules: The Oxford Style Guide 2nd edition (author-date, bracketed date with comma)"
  },
  {
    "bibliography": true,
    "id": "new-harts-rules-notes",
    "kind": "note",
    "own": false,
    "title": "New Hart's Rules: The Oxford Style Guide 2nd edition (notes)"
  },
  {
    "bibliography": true,
    "id": "nlm-citation-sequence",
    "kind": "numeric",
    "own": false,
    "title": "NLM/Vancouver: Citing Medicine 2nd edition (citation-sequence)"
  },
  {
    "bibliography": true,
    "id": "norsk-apa-manual",
    "kind": "author-date",
    "own": false,
    "title": "Norsk APA-manual - APA 7th edition (author-date)"
  },
  {
    "bibliography": true,
    "id": "oscola",
    "kind": "note",
    "own": false,
    "title": "OSCOLA 4th edition"
  },
  {
    "bibliography": true,
    "id": "pnas",
    "kind": "numeric",
    "own": false,
    "title": "Proceedings of the National Academy of Sciences of the United States of America"
  },
  {
    "bibliography": true,
    "id": "plos",
    "kind": "numeric",
    "own": false,
    "title": "Public Library of Science"
  },
  {
    "bibliography": true,
    "id": "sage-harvard",
    "kind": "author-date",
    "own": false,
    "title": "SAGE (author-date/Harvard)"
  },
  {
    "bibliography": true,
    "id": "society-of-biblical-literature-author-date",
    "kind": "author-date",
    "own": false,
    "title": "SBL Handbook of Style 2nd edition (author-date)"
  },
  {
    "bibliography": true,
    "id": "society-of-biblical-literature-fullnote-bibliography",
    "kind": "note",
    "own": false,
    "title": "SBL Handbook of Style 2nd edition (notes)"
  },
  {
    "bibliography": true,
    "id": "science",
    "kind": "numeric",
    "own": false,
    "title": "Science"
  },
  {
    "bibliography": true,
    "id": "springer-basic-author-date",
    "kind": "author-date",
    "own": false,
    "title": "Springer - Basic (author-date)"
  },
  {
    "bibliography": true,
    "id": "taylor-and-francis-chicago-author-date",
    "kind": "author-date",
    "own": false,
    "title": "Taylor & Francis Journals Standard Reference Style Guide: Chicago author-date version 2.0"
  },
  {
    "bibliography": true,
    "id": "the-journal-of-hellenic-studies",
    "kind": "author-date",
    "own": false,
    "title": "The Journal of Hellenic Studies"
  },
  {
    "bibliography": true,
    "id": "the-lancet",
    "kind": "numeric",
    "own": false,
    "title": "The Lancet"
  },
  {
    "bibliography": true,
    "id": "unified-style-sheet-for-linguistics",
    "kind": "author-date",
    "own": false,
    "title": "Unified style sheet for linguistics"
  }
];

export const preview: documents.Preview = {
  "count": 2,
  "height": 842.0,
  "missing": [
    "gone"
  ],
  "pages": [
    {
      "number": 1,
      "svg": "<svg/>",
      "texts": [
        {
          "baseline": 100.5,
          "size": 11.0,
          "text": "Wrath",
          "width": 40.25,
          "x": 72.0
        }
      ]
    }
  ],
  "places": [
    {
      "element": "e1",
      "page": 1,
      "y": 72.0
    }
  ],
  "spots": [
    {
      "bottom": 130.25,
      "page": 1,
      "top": 90.5,
      "what": "kind:quote"
    }
  ],
  "substitute": "Libertinus Serif",
  "tooMuch": [
    "e1"
  ],
  "warnings": [
    "A remark."
  ],
  "width": 595.0
};

export const kinds: documents.KindEntry[] = [
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "text",
    "style": "Body Text",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "quote",
    "id": "quote",
    "style": "Block Text",
    "words": false
  },
  {
    "basedOn": "quote",
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "epigraph",
    "style": "Epigraph",
    "words": false
  },
  {
    "basedOn": "quote",
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "attribution",
    "style": "Attribution",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "lines",
    "id": "line",
    "style": "Line",
    "words": false
  },
  {
    "basedOn": null,
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "speaker",
    "style": "Speaker",
    "words": true
  },
  {
    "basedOn": null,
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "direction",
    "style": "Stage Direction",
    "words": true
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "scene",
    "style": "Scene Heading",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "action",
    "style": "Action",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "character",
    "style": "Character",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "dialogue",
    "style": "Dialogue",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "parenthetical",
    "style": "Parenthetical",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "transition",
    "style": "Transition",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "glossary",
    "id": "headword",
    "style": "Headword",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "glossary",
    "id": "gloss",
    "style": "Gloss",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "list",
    "id": "item",
    "style": "",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "list",
    "id": "numbered",
    "style": "",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "list",
    "id": "todo",
    "style": "",
    "words": false
  },
  {
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "code",
    "id": "code",
    "style": "Source Code",
    "words": false
  },
  {
    "basedOn": null,
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "break",
    "style": "Section Break",
    "words": false
  },
  {
    "basedOn": null,
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "draft",
    "style": "",
    "words": false
  },
  {
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "foreign",
    "style": "Foreign",
    "words": false
  },
  {
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "title",
    "style": "Title of a Work",
    "words": false
  },
  {
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "term",
    "style": "Term",
    "words": false
  },
  {
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "mention",
    "style": "Mention",
    "words": false
  },
  {
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "highlight",
    "style": "",
    "words": false
  }
];

export const formatLooks: documents.FormatLooks = {
  "kinds": {
    "action": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "11pt",
        "spaceBefore": "11pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "attribution": {
      "look": {
        "align": "right",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "1.27cm",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "6pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "break": {
      "look": {
        "align": "center",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": true,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "12pt",
        "spaceBefore": "12pt",
        "text": "* * *",
        "underline": false
      },
      "said": false
    },
    "character": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "upper",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "5.6cm",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": true,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "11pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "code": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 1.0,
        "monospace": true,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "6pt",
        "spaceBefore": "6pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "dialogue": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "2.5cm",
        "indentRight": "3.8cm",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "direction": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "1cm",
        "indentRight": "0pt",
        "italic": true,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "3pt",
        "spaceBefore": "3pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "draft": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "1.27cm",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "epigraph": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "4cm",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "18pt",
        "spaceBefore": "6pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "foreign": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": true,
        "keepWithNext": false,
        "lineSpacing": 0.0,
        "monospace": false,
        "newPage": false,
        "size": 0.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "gloss": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "1.27cm",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "6pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "headword": {
      "look": {
        "align": "left",
        "bold": true,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": true,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "6pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "highlight": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 0.0,
        "monospace": false,
        "newPage": false,
        "size": 0.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "item": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "1.27cm",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "line": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "1cm",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "mention": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 0.0,
        "monospace": false,
        "newPage": false,
        "size": 0.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "numbered": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "1.27cm",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "parenthetical": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "4cm",
        "indentRight": "4cm",
        "italic": false,
        "keepWithNext": true,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "quote": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "1.27cm",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "6pt",
        "spaceBefore": "6pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "scene": {
      "look": {
        "align": "left",
        "bold": true,
        "case": "upper",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": true,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "11pt",
        "spaceBefore": "19pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "speaker": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "smallcaps",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "1cm",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "3pt",
        "spaceBefore": "8pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "term": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": true,
        "keepWithNext": false,
        "lineSpacing": 0.0,
        "monospace": false,
        "newPage": false,
        "size": 0.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "text": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "1.27cm",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "title": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "0pt",
        "font": "",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": true,
        "keepWithNext": false,
        "lineSpacing": 0.0,
        "monospace": false,
        "newPage": false,
        "size": 0.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "todo": {
      "look": {
        "align": "left",
        "bold": false,
        "case": "none",
        "colour": "",
        "firstLine": "1.27cm",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "0pt",
        "spaceBefore": "0pt",
        "text": "",
        "underline": false
      },
      "said": false
    },
    "transition": {
      "look": {
        "align": "right",
        "bold": false,
        "case": "upper",
        "colour": "",
        "firstLine": "0pt",
        "font": "Times New Roman",
        "indentLeft": "0pt",
        "indentRight": "0pt",
        "italic": false,
        "keepWithNext": false,
        "lineSpacing": 2.0,
        "monospace": false,
        "newPage": false,
        "size": 12.0,
        "spaceAfter": "11pt",
        "spaceBefore": "11pt",
        "text": "",
        "underline": false
      },
      "said": false
    }
  },
  "things": {
    "bibliography": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "figure-caption": {
      "align": "center",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 1.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "footer": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 1.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "header": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 1.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "heading-1": {
      "align": "left",
      "bold": true,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": true,
      "lineSpacing": 1.0,
      "monospace": false,
      "newPage": false,
      "size": 14.0,
      "spaceAfter": "12pt",
      "spaceBefore": "24pt",
      "text": "",
      "underline": false
    },
    "heading-2": {
      "align": "left",
      "bold": true,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": true,
      "lineSpacing": 1.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "6pt",
      "spaceBefore": "18pt",
      "text": "",
      "underline": false
    },
    "heading-3": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": true,
      "keepWithNext": true,
      "lineSpacing": 1.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "6pt",
      "spaceBefore": "12pt",
      "text": "",
      "underline": false
    },
    "notes": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 1.0,
      "monospace": false,
      "newPage": false,
      "size": 10.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-about-the-author": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-abstract": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-acknowledgements": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-afterword": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-appendix": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-back-section": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-bibliography": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-blurb": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-cast": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-contents": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-copyright": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 9.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-cover": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-dedication": {
      "align": "center",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": true,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-epigraph": {
      "align": "center",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-foreword": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-front-section": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-glossary": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-half-title": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-keywords": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-list-of-figures": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-list-of-tables": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-own-page": {
      "align": "center",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-preface": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-setting": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-signature": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-standfirst": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": true,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "part-title-page": {
      "align": "left",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 2.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "table-caption": {
      "align": "center",
      "bold": false,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": false,
      "lineSpacing": 1.0,
      "monospace": false,
      "newPage": false,
      "size": 12.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    },
    "title": {
      "align": "center",
      "bold": true,
      "case": "none",
      "colour": "",
      "firstLine": "0pt",
      "font": "Times New Roman",
      "indentLeft": "0pt",
      "indentRight": "0pt",
      "italic": false,
      "keepWithNext": true,
      "lineSpacing": 1.0499999523162842,
      "monospace": false,
      "newPage": false,
      "size": 16.0,
      "spaceAfter": "0pt",
      "spaceBefore": "0pt",
      "text": "",
      "underline": false
    }
  }
};

export const template: templates.Template = {
  "contents": [
    {
      "part": "body"
    },
    {
      "part": "notes"
    }
  ],
  "description": "",
  "group": "plain",
  "id": "plain",
  "kindKeys": {
    "1": "quote",
    "2": "line",
    "3": "item",
    "4": "numbered",
    "5": "code",
    "6": "epigraph",
    "7": "attribution"
  },
  "kinds": [],
  "look": {
    "bibliography": {
      "entrySpacing": "3pt",
      "hangingIndent": "0.8cm",
      "lineSpacing": 1.2,
      "size": 10.5
    },
    "font": {
      "family": "Libertinus Serif",
      "size": 11.5
    },
    "footer": {
      "center": [],
      "firstPage": false,
      "shown": false
    },
    "header": {
      "firstPage": false
    },
    "headings": {
      "levels": [
        {
          "align": "left",
          "begins": "text",
          "bold": true,
          "case": "none",
          "counted": "under",
          "indent": false,
          "italic": false,
          "numbering": "as-above",
          "runIn": false,
          "size": 15,
          "spaceAfter": "10pt",
          "spaceBefore": "26pt"
        },
        {
          "align": "left",
          "begins": "text",
          "bold": true,
          "case": "none",
          "counted": "under",
          "indent": false,
          "italic": false,
          "numbering": "as-above",
          "runIn": false,
          "size": 12.5,
          "spaceAfter": "6pt",
          "spaceBefore": "18pt"
        },
        {
          "align": "left",
          "begins": "text",
          "bold": false,
          "case": "none",
          "counted": "under",
          "indent": false,
          "italic": true,
          "numbering": "as-above",
          "runIn": false,
          "size": 11.5,
          "spaceAfter": "4pt",
          "spaceBefore": "12pt"
        }
      ]
    },
    "notes": {
      "lineSpacing": 1.1,
      "size": 9.5
    },
    "page": {
      "marginBottom": "3.2cm",
      "marginLeft": "3.4cm",
      "marginRight": "3.4cm",
      "marginTop": "3cm"
    },
    "quote": {
      "indentLeft": "0.8cm",
      "indentRight": "0.8cm",
      "lineSpacing": 1.2,
      "size": 10.5
    },
    "style": "harvard-cite-them-right",
    "text": {
      "align": "justified",
      "hyphenate": true,
      "indent": "0.5cm",
      "indentFirst": false,
      "lineSpacing": 1.25
    },
    "title": {
      "align": "left",
      "showAffiliations": false,
      "showDate": true,
      "size": 22
    }
  },
  "name": "Plain document",
  "outputs": [
    {
      "id": "document",
      "targets": [
        "pdf",
        "pdf-latex",
        "docx",
        "odt",
        "latex",
        "typst",
        "markdown",
        "html",
        "epub"
      ]
    }
  ],
  "passageKinds": [],
  "requirements": {
    "abstractWords": null,
    "anonymous": false,
    "keywords": null,
    "note": "",
    "words": null
  }
};

export const templateSummaries: templates.TemplateSummary[] = [
  {
    "checked": "",
    "confidence": "",
    "contents": [
      {
        "part": "body"
      },
      {
        "part": "notes"
      }
    ],
    "description": "",
    "group": "plain",
    "id": "plain",
    "name": "Plain document",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.25,
      "paper": "a4",
      "size": 11.5,
      "style": "harvard-cite-them-right",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "article",
    "id": "article",
    "name": "Journal article",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.25,
      "paper": "a4",
      "size": 11.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "article",
    "id": "paper",
    "name": "Paper",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.25,
      "paper": "a4",
      "size": 11.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "contents"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "article",
    "id": "report",
    "name": "Report",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.25,
      "paper": "a4",
      "size": 11.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "book",
    "id": "book",
    "name": "Academic book",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.25,
      "paper": "a4",
      "size": 11.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "contents"
      },
      {
        "part": "list-of-figures"
      },
      {
        "part": "list-of-tables"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "book",
    "id": "thesis",
    "name": "Thesis",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.25,
      "paper": "a4",
      "size": 11.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "kind": "cover"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "part": "contents"
      },
      {
        "part": "body"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "fiction",
    "id": "story-collection",
    "name": "Collection of stories",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.2999999523162842,
      "paper": "a5",
      "size": 10.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "kind": "cover"
      },
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "part": "body"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "fiction",
    "id": "novel",
    "name": "Novel",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.2999999523162842,
      "paper": "a5",
      "size": 10.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "fiction",
    "id": "novel-manuscript",
    "name": "Novel manuscript",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "fiction",
    "id": "short-story",
    "name": "Short story",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "low",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "cast"
      },
      {
        "kind": "setting"
      },
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "stage",
    "id": "play",
    "name": "Play",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 1.5,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "low",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "stage",
    "id": "screenplay",
    "name": "Screenplay",
    "own": false,
    "pages": {
      "font": "Courier New",
      "height": "297mm",
      "lineSpacing": 1.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "low",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "dedication"
      },
      {
        "part": "contents"
      },
      {
        "part": "body"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "poetry",
    "id": "poems",
    "name": "Poems",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.350000023841858,
      "paper": "a5",
      "size": 11.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "other",
    "id": "blog-post",
    "name": "Blog post",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.25,
      "paper": "a4",
      "size": 11.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "part": "body"
      },
      {
        "kind": "signature"
      }
    ],
    "description": "",
    "group": "other",
    "id": "letter",
    "name": "Letter",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.25,
      "paper": "a4",
      "size": 11.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "",
    "confidence": "",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "other",
    "id": "manuscript",
    "name": "Manuscript",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-10-11",
    "confidence": "medium",
    "contents": [
      {
        "kind": "standfirst"
      },
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "other",
    "id": "news-article",
    "name": "News article",
    "own": false,
    "pages": {
      "font": "Libertinus Serif",
      "height": "297mm",
      "lineSpacing": 1.25,
      "paper": "a4",
      "size": 11.5,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "plain",
    "checked": "2026-11-30",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "other",
    "id": "presentation",
    "name": "Presentation",
    "own": false,
    "pages": {
      "font": "Arial",
      "height": "297mm",
      "lineSpacing": 1.2000000476837158,
      "paper": "screen-16-9",
      "size": 22.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "american-anthropologist",
    "name": "American Anthropologist",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-author-date",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": null,
      "note": "Research articles at most 8,000 words at first submission, including figures, tables, references and notes, and excluding transcriptions and the abstract; up to 10,500 after acceptance. Abstract of 200 words.",
      "words": 8000
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "american-economic-review",
    "name": "American Economic Review",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 1.5,
      "paper": "letter",
      "size": 11.0,
      "style": "chicago-author-date",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 100,
      "anonymous": false,
      "keywords": null,
      "note": "The limit is stated in pages: it is strongly recommended that manuscripts not exceed 40 pages in 11-point type, or 45 in 12-point, with 1.5 spacing and 1-inch margins, figures, tables, references and appendices included. Abstract of 100 words or fewer.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "american-political-science-review",
    "name": "American Political Science Review",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-author-date-17th-edition",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 150,
      "anonymous": true,
      "keywords": null,
      "note": "No strict limit on length: most articles are under 11,000 words and research notes under 7,000. The count includes tables, figures and footnotes, and excludes the reference list and supplementary material. Abstract of 150 words or less.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2025-07-18",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "american-sociological-review",
    "name": "American Sociological Review",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "american-sociological-association",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": 5,
      "note": "At most 15,000 words including text, references and footnotes, excluding tables and figures. Abstract of 150 to 200 words; four or five key words.",
      "words": 15000
    }
  },
  {
    "basedOn": "article",
    "checked": "2025-07-06",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "classical-philology",
    "name": "Classical Philology",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 100,
      "anonymous": true,
      "keywords": null,
      "note": "The limit is stated in pages: manuscripts longer than 45 double-spaced pages are not considered. Abstract of 100 words or fewer.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "history-and-theory",
    "name": "History and Theory",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 300,
      "anonymous": false,
      "keywords": 8,
      "note": "No word limit as such; successful articles are generally of 8,000-10,000 words, including notes, abstract and keywords. Abstract of 200-300 words; 6 to 8 keywords.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "journal-of-biblical-literature",
    "name": "Journal of Biblical Literature",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "society-of-biblical-literature-fullnote-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": null,
      "note": "At most 10,000 words including footnotes, roughly 38-40 pages. Abstract of no more than 200 words.",
      "words": 10000
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "bibliography"
      },
      {
        "part": "notes"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "language-accepted",
    "name": "Language (accepted manuscript)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 1.5,
      "paper": "letter",
      "size": 12.0,
      "style": "language",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 100,
      "anonymous": false,
      "keywords": 7,
      "note": "Abstract of about 100 words (the Cambridge page: at most 200); 5-7 keywords. Research articles ideally at most 12,000 words and never more than 18,000, including notes, charts, tables and appendices but excluding references.",
      "words": 18000
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "bibliography"
      },
      {
        "part": "notes"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "language-submission",
    "name": "Language (submission for review)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "language",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": 7,
      "note": "Research articles ideally at most 12,000 words and never more than 18,000, including notes, charts, tables and appendices but excluding references; research reports under 9,000. Abstract of at most 200 words; 5-7 keywords.",
      "words": 18000
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "mind",
    "name": "Mind",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 1.149999976158142,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": null,
      "note": "No formal limit on length (until recently 8,000 words); Discussions about 4,000 words. Abstract of 50-200 words.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "nature",
    "name": "Nature",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "nature",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": false,
      "keywords": null,
      "note": "No word limit is entered: the typical text has 2,500 words for an article of 6 pages and 4,300 for one of 8, not counting title, authors, acknowledgements and references. Methods typically at most 3,000 words; about 50 references. Summary paragraph ideally of no more than 200 words.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "past-and-present",
    "name": "Past & Present",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "past-and-present",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": true,
      "keywords": null,
      "note": "The target is 8,000-10,000 words excluding notes; articles should not exceed 12,000 words including footnotes. Abstract of 200-250 words. Up to twelve illustrations.",
      "words": 12000
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "plos-one",
    "name": "PLOS ONE",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "plos",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 300,
      "anonymous": false,
      "keywords": null,
      "note": "Manuscripts can be of any length. Abstract of at most 300 words.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2025-09-06",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "psychological-review",
    "name": "Psychological Review",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "apa",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": false,
      "keywords": 5,
      "note": "No upper bound on length, but authors of texts longer than 15,000 words are asked to justify it. Abstract of at most 250 words, on a separate page; up to five keywords.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2025-08-10",
    "confidence": "medium",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "science",
    "name": "Science",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 1.0,
      "paper": "letter",
      "size": 12.0,
      "style": "science",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 125,
      "anonymous": false,
      "keywords": null,
      "note": "Research Articles at most 3,000 words of main text, with 3 to 5 display items and about 50 references; up to 6,000 words in the extended online format. Abstract of 125 words or less.",
      "words": 3000
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "american-historical-review",
    "name": "The American Historical Review",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-notes-bibliography-17th-edition",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": 5,
      "note": "At most 8,000 words, not counting notes, tables and charts; footnotes should be between 4,000 and 5,000 words. Abstract of 150-200 words and four or five keywords, entered in the submission form.",
      "words": 8000
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "art-bulletin",
    "name": "The Art Bulletin",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 100,
      "anonymous": true,
      "keywords": null,
      "note": "At most 16,000 words including endnotes. Abstract of 100 words. The title, subtitle included, has at most 85 characters. At most 20 figures.",
      "words": 16000
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "classical-quarterly",
    "name": "The Classical Quarterly",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": true,
      "keywords": 8,
      "note": "At most 12,000 words, footnotes and abstract included: 'a maximum, not a target'. Abstract of up to 250 words; six to eight keywords.",
      "words": 12000
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "journal",
    "id": "journal-of-hellenic-studies",
    "name": "The Journal of Hellenic Studies",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "the-journal-of-hellenic-studies",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": 5,
      "note": "Normally at most 9,000 words including footnotes. Abstract of at most 200 words; up to 5 keywords.",
      "words": 9000
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "medium",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "bloomsbury-academic",
    "name": "Bloomsbury Academic (books)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "bloomsbury-academic",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "brill-books",
    "name": "Brill (books)",
    "own": false,
    "pages": {
      "font": "Brill",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": 10,
      "note": "For contributions to edited volumes: an abstract of about 200 words and about 6-10 keywords. The total word count, bibliography and footnotes included, is reported with the proposal.",
      "words": null
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "cappelen-damm-kunst-og-kultur",
    "name": "Cappelen Damm Forskning: Kunst og kultur i opplæring",
    "own": false,
    "pages": {
      "font": "Calibri",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 11.0,
      "style": "apa",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": false,
      "keywords": 6,
      "note": "Chapters of anthologies 5000-7000 words; monographs up to 300 pages. Abstract of 150-250 words; 4-6 keywords.",
      "words": 7000
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "cappelen-damm-libelli",
    "name": "Cappelen Damm Forskning: Libelli",
    "own": false,
    "pages": {
      "font": "Calibri",
      "height": "297mm",
      "lineSpacing": 1.5,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-shortened-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": true,
      "keywords": 7,
      "note": "50-100 standard pages (17,500-35,000 words), notes, bibliography and illustrations included. English abstract of 150-250 words; 5-7 English keywords.",
      "words": 35000
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "routledge-books",
    "name": "Routledge / Taylor & Francis (books)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": false,
      "keywords": null,
      "note": "An abstract of 100-200 words is required for every chapter, introduction and conclusion included. The contracted word count includes notes and references.",
      "words": null
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "sage-books",
    "name": "SAGE (books)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "apa",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "The word limit and the count of artwork are set in the contract.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "taylor-francis-journals",
    "name": "Taylor & Francis journals",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": 6,
      "note": "Five or six keywords where the journal gives no number. Limits on length and abstract are the journal's own.",
      "words": null
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "universitetsforlaget-books",
    "name": "Universitetsforlaget (books, general guide)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "apa",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "universitetsforlaget-open-access",
    "name": "Universitetsforlaget (open access research books)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 1.5,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": false,
      "keywords": 5,
      "note": "A chapter should as a rule be 6000-8000 words; the length of the whole is agreed with the publisher. English abstract of 150-250 words and 4-5 English keywords for every chapter.",
      "words": 8000
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "university-of-chicago-press-books",
    "name": "University of Chicago Press (books)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "book",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "half-title"
      },
      {
        "part": "title-page"
      },
      {
        "kind": "copyright"
      },
      {
        "kind": "dedication"
      },
      {
        "kind": "epigraph"
      },
      {
        "part": "contents"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "glossary"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "publisher",
    "id": "yale-university-press",
    "name": "Yale University Press (books)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "Length and the number of illustrations are as the contract stipulates.",
      "words": null
    }
  },
  {
    "basedOn": "article",
    "checked": "2026-09-18",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "kind": "abstract"
      },
      {
        "part": "keywords"
      },
      {
        "part": "body"
      },
      {
        "kind": "appendix"
      },
      {
        "kind": "acknowledgements"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "style-guide",
    "id": "apa-7-professional",
    "name": "APA 7 (professional paper)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "apa",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": false,
      "keywords": 5,
      "note": "Abstract at most 250 words unless the journal says otherwise; three to five keywords. The source sets no limit on length and recommends counting words rather than pages.",
      "words": null
    }
  },
  {
    "basedOn": "paper",
    "checked": "2026-09-18",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "style-guide",
    "id": "apa-7-student",
    "name": "APA 7 (student paper)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "apa",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "Student papers normally have no abstract. Where one is requested: at most 250 words, and three to five keywords.",
      "words": null
    }
  },
  {
    "basedOn": "paper",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "style-guide",
    "id": "chicago-turabian-paper",
    "name": "Chicago / Turabian (paper)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-notes-bibliography-17th-edition",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "paper",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "style-guide",
    "id": "mhra-4",
    "name": "MHRA Style Guide 4",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "mhra-notes",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "paper",
    "checked": "2025-01-19",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "style-guide",
    "id": "mla-9",
    "name": "MLA 9 (research paper)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "modern-language-association",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  },
  {
    "basedOn": "paper",
    "checked": "2026-09-27",
    "confidence": "high",
    "contents": [
      {
        "part": "title-page"
      },
      {
        "part": "body"
      },
      {
        "part": "notes"
      },
      {
        "part": "bibliography"
      }
    ],
    "description": "",
    "group": "style-guide",
    "id": "sbl-2-student",
    "name": "SBL Handbook of Style 2 (student paper)",
    "own": false,
    "pages": {
      "font": "Times New Roman",
      "height": "297mm",
      "lineSpacing": 2.0,
      "paper": "letter",
      "size": 12.0,
      "style": "society-of-biblical-literature-fullnote-bibliography",
      "width": "210mm"
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "words": null
    }
  }
];

export const partKinds: templates.PartKindEntry[] = [
  {
    "basedOn": null,
    "group": "front",
    "id": "front-section",
    "look": {},
    "one": false,
    "place": "front",
    "style": "Front Section"
  },
  {
    "basedOn": null,
    "group": "back",
    "id": "back-section",
    "look": {},
    "one": false,
    "place": "back",
    "style": "Back Section"
  },
  {
    "basedOn": null,
    "group": "front",
    "id": "own-page",
    "look": {
      "align": "center",
      "heading": false,
      "ownPage": true
    },
    "one": false,
    "place": "front",
    "style": "Own Page"
  },
  {
    "basedOn": null,
    "group": "cover",
    "id": "cover",
    "look": {
      "heading": false
    },
    "one": true,
    "place": "cover",
    "style": "Cover"
  },
  {
    "basedOn": "front-section",
    "group": "front",
    "id": "abstract",
    "look": {},
    "one": true,
    "place": "front",
    "style": "Abstract"
  },
  {
    "basedOn": "own-page",
    "group": "front",
    "id": "dedication",
    "look": {
      "italic": true
    },
    "one": false,
    "place": "front",
    "style": "Dedication"
  },
  {
    "basedOn": "own-page",
    "group": "front",
    "id": "epigraph",
    "look": {},
    "one": false,
    "place": "front",
    "style": "Epigraph Page"
  },
  {
    "basedOn": "own-page",
    "group": "front",
    "id": "copyright",
    "look": {
      "align": "left",
      "size": 9.0
    },
    "one": true,
    "place": "front",
    "style": "Copyright"
  },
  {
    "basedOn": "front-section",
    "group": "front",
    "id": "foreword",
    "look": {},
    "one": false,
    "place": "front",
    "style": "Foreword"
  },
  {
    "basedOn": "front-section",
    "group": "front",
    "id": "preface",
    "look": {},
    "one": false,
    "place": "front",
    "style": "Preface"
  },
  {
    "basedOn": "front-section",
    "group": "front",
    "id": "cast",
    "look": {},
    "one": false,
    "place": "front",
    "style": "Cast"
  },
  {
    "basedOn": "front-section",
    "group": "front",
    "id": "setting",
    "look": {},
    "one": false,
    "place": "front",
    "style": "Setting"
  },
  {
    "basedOn": "front-section",
    "group": "front",
    "id": "standfirst",
    "look": {
      "heading": false,
      "italic": true
    },
    "one": true,
    "place": "front",
    "style": "Standfirst"
  },
  {
    "basedOn": "back-section",
    "group": "back",
    "id": "acknowledgements",
    "look": {},
    "one": false,
    "place": "back",
    "style": "Acknowledgements"
  },
  {
    "basedOn": "back-section",
    "group": "back",
    "id": "appendix",
    "look": {
      "lettered": true
    },
    "one": false,
    "place": "back",
    "style": "Appendix"
  },
  {
    "basedOn": "back-section",
    "group": "back",
    "id": "afterword",
    "look": {},
    "one": false,
    "place": "back",
    "style": "Afterword"
  },
  {
    "basedOn": "back-section",
    "group": "back",
    "id": "glossary",
    "look": {},
    "one": false,
    "place": "back",
    "style": "Glossary"
  },
  {
    "basedOn": "back-section",
    "group": "back",
    "id": "about-the-author",
    "look": {},
    "one": true,
    "place": "back",
    "style": "About the Author"
  },
  {
    "basedOn": "back-section",
    "group": "back",
    "id": "signature",
    "look": {
      "heading": false
    },
    "one": true,
    "place": "back",
    "style": "Signature"
  },
  {
    "basedOn": "cover",
    "group": "cover",
    "id": "blurb",
    "look": {
      "heading": false
    },
    "one": true,
    "place": "cover",
    "style": "Blurb"
  },
  {
    "basedOn": null,
    "group": "front",
    "id": "title-page",
    "look": {
      "heading": false
    },
    "one": true,
    "place": "here",
    "style": "Title Page Text"
  },
  {
    "basedOn": null,
    "group": "front",
    "id": "half-title",
    "look": {
      "heading": false
    },
    "one": true,
    "place": "here",
    "style": "Half Title Text"
  },
  {
    "basedOn": null,
    "group": "front",
    "id": "keywords",
    "look": {
      "heading": false
    },
    "one": true,
    "place": "here",
    "style": "Keywords Text"
  },
  {
    "basedOn": null,
    "group": "front",
    "id": "contents",
    "look": {},
    "one": true,
    "place": "here",
    "style": "Contents Text"
  },
  {
    "basedOn": null,
    "group": "front",
    "id": "list-of-figures",
    "look": {},
    "one": true,
    "place": "here",
    "style": "List of Figures Text"
  },
  {
    "basedOn": null,
    "group": "front",
    "id": "list-of-tables",
    "look": {},
    "one": true,
    "place": "here",
    "style": "List of Tables Text"
  },
  {
    "basedOn": null,
    "group": "back",
    "id": "bibliography",
    "look": {},
    "one": true,
    "place": "here",
    "style": "Bibliography Text"
  }
];

export const systemInfo: system.SystemInfo = {
  "dataDir": "/data",
  "dataFolderChosen": true,
  "logs": "/data/logs",
  "platform": "linux",
  "user": "Some One",
  "version": "0.0.0"
};

export const dataFolderCheck: system.DataFolderCheck = {
  "current": false,
  "holds": "glaukopis"
};

export const dataFolderProgress: system.DataFolderProgress = {
  "count": 10,
  "done": 3
};

export const projectUpdate: projects.ProjectUpdate = {
  "id": "p1",
  "update": "AAA="
};

export const changed: changes.Area = "projects";

export const languagesInfo: system.LanguagesInfo = {
  "interface": [
    {
      "name": "norsk bokmål",
      "tag": "nb"
    }
  ],
  "interfaceDefault": "nb",
  "system": "nb-NO",
  "textDefault": "nb",
  "texts": [
    "en",
    "nb"
  ]
};

export const settingsLoaded: system.SettingsLoaded = {
  "setAside": {
    "path": "/data/settings.json.broken-20260101T000000Z",
    "personKept": true,
    "reason": "not JSON"
  },
  "settings": {
    "textSize": 17,
    "theme": "dark"
  }
};

export const zipEntry: system.ZipEntry = {
  "name": "content.json",
  "text": "[]"
};

export const pasted: clipboard.Pasted = {
  "files": [
    "/home/someone/letter.pdf"
  ],
  "html": null,
  "pictures": [
    {
      "data": "iVBORw0KGgo=",
      "mime": "image/png",
      "name": "",
      "path": null
    },
    {
      "data": "",
      "mime": "image/png",
      "name": "dot.png",
      "path": "/home/someone/dot.png"
    }
  ],
  "text": "Wrath",
  "url": "https://example.org/page"
};

export const notebookFile: notebook.NotebookFile = {
  "camera": {
    "make": "Samsung",
    "model": "SM-S908B"
  },
  "file": {
    "added": "2026-01-01T00:00:00Z",
    "alt": "",
    "bookmarks": [],
    "exists": true,
    "folder": "00000000-0000-4000-8000-000000000000",
    "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
    "height": 1,
    "kind": "picture",
    "madeFrom": null,
    "name": "plate.png",
    "origin": "/data/plate.png",
    "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
    "references": [],
    "size": 70,
    "snippets": null,
    "width": 1
  },
  "pixels": {
    "height": 3000,
    "width": 4000
  },
  "place": {
    "lat": 59.9,
    "lon": 10.75
  },
  "shown": {
    "added": "2026-01-01T00:00:00Z",
    "alt": "",
    "bookmarks": [],
    "exists": true,
    "folder": "00000000-0000-4000-8000-000000000000",
    "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
    "height": 1,
    "kind": "picture",
    "madeFrom": null,
    "name": "plate.png",
    "origin": "/data/plate.png",
    "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
    "references": [],
    "size": 70,
    "snippets": null,
    "width": 1
  },
  "taken": "2026-01-01T00:00:00Z",
  "time": "2026-01-01T00:00:00Z",
  "turned": 6
};

export const takenFiles: notebook.TakenFiles = {
  "files": [
    {
      "camera": null,
      "file": {
        "added": "2026-01-01T00:00:00Z",
        "alt": "",
        "bookmarks": [],
        "exists": true,
        "folder": "00000000-0000-4000-8000-000000000000",
        "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
        "height": 1,
        "kind": "picture",
        "madeFrom": null,
        "name": "plate.png",
        "origin": "/data/plate.png",
        "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
        "references": [],
        "size": 70,
        "snippets": null,
        "width": 1
      },
      "pixels": null,
      "place": null,
      "shown": null,
      "taken": null,
      "time": null,
      "turned": null
    }
  ],
  "problems": [
    "a.pdf: not there"
  ]
};

export const pdfPages: notebook.PdfPages = {
  "leftOut": [
    7
  ],
  "pages": [
    {
      "label": "iv",
      "number": 5,
      "own": true,
      "taken": {
        "camera": null,
        "file": {
          "added": "2026-01-01T00:00:00Z",
          "alt": "",
          "bookmarks": [],
          "exists": true,
          "folder": "00000000-0000-4000-8000-000000000000",
          "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
          "height": 1,
          "kind": "picture",
          "madeFrom": null,
          "name": "plate.png",
          "origin": "/data/plate.png",
          "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
          "references": [],
          "size": 70,
          "snippets": null,
          "width": 1
        },
        "pixels": null,
        "place": null,
        "shown": {
          "added": "2026-01-01T00:00:00Z",
          "alt": "",
          "bookmarks": [],
          "exists": true,
          "folder": "00000000-0000-4000-8000-000000000000",
          "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
          "height": 1,
          "kind": "picture",
          "madeFrom": null,
          "name": "plate.png",
          "origin": "/data/plate.png",
          "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
          "references": [],
          "size": 70,
          "snippets": null,
          "width": 1
        },
        "taken": null,
        "time": null,
        "turned": null
      },
      "words": "The words\nof the page"
    },
    {
      "label": null,
      "number": 6,
      "own": false,
      "taken": {
        "camera": null,
        "file": {
          "added": "2026-01-01T00:00:00Z",
          "alt": "",
          "bookmarks": [],
          "exists": true,
          "folder": "00000000-0000-4000-8000-000000000000",
          "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
          "height": 1,
          "kind": "picture",
          "madeFrom": null,
          "name": "plate.png",
          "origin": "/data/plate.png",
          "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
          "references": [],
          "size": 70,
          "snippets": null,
          "width": 1
        },
        "pixels": null,
        "place": null,
        "shown": null,
        "taken": null,
        "time": null,
        "turned": null
      },
      "words": null
    }
  ]
};

export const notebookUpdate: notebook.NotebookUpdate = {
  "update": "AAA="
};

export const inboxItems: notebook.InboxItem[] = [
  {
    "alt": "",
    "app": "",
    "device": "",
    "doc": null,
    "files": [],
    "html": "",
    "id": "1763208000000-abcdefgh",
    "image": {
      "camera": null,
      "file": {
        "added": "2026-01-01T00:00:00Z",
        "alt": "",
        "bookmarks": [],
        "exists": true,
        "folder": "00000000-0000-4000-8000-000000000000",
        "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
        "height": 1,
        "kind": "picture",
        "madeFrom": null,
        "name": "plate.png",
        "origin": "/data/plate.png",
        "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
        "references": [],
        "size": 70,
        "snippets": null,
        "width": 1
      },
      "pixels": null,
      "place": null,
      "shown": {
        "added": "2026-01-01T00:00:00Z",
        "alt": "",
        "bookmarks": [],
        "exists": true,
        "folder": "00000000-0000-4000-8000-000000000000",
        "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
        "height": 1,
        "kind": "picture",
        "madeFrom": null,
        "name": "plate.png",
        "origin": "/data/plate.png",
        "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
        "references": [],
        "size": 70,
        "snippets": null,
        "width": 1
      },
      "taken": null,
      "time": null,
      "turned": null
    },
    "kind": "region",
    "meta": {},
    "parts": [],
    "series": "",
    "text": "",
    "title": "An article",
    "url": "https://example.org/an-article",
    "when": "2026-01-01T00:00:00Z",
    "windows": []
  },
  {
    "alt": "",
    "app": "",
    "device": "",
    "doc": null,
    "files": [],
    "html": "<p>What it <em>says</em>.</p>",
    "id": "1763208060000-bcdefghi",
    "image": null,
    "kind": "selection",
    "meta": {},
    "parts": [],
    "series": "",
    "text": "What it says.",
    "title": "An article",
    "url": "https://example.org/an-article",
    "when": "2026-01-01T00:00:00Z",
    "windows": []
  },
  {
    "alt": "",
    "app": "",
    "device": "",
    "doc": null,
    "files": [],
    "html": "<p>What it says.</p>",
    "id": "1763208120000-bcdefghj",
    "image": null,
    "kind": "page",
    "meta": {
      "author": "A. Glaux",
      "doi": "10.1234/owl.5"
    },
    "parts": [
      {
        "alt": "",
        "caption": "",
        "html": "<p>What it says.</p>",
        "image": null,
        "kind": "text",
        "name": "Owls",
        "src": "",
        "text": "What it says."
      },
      {
        "alt": "An owl",
        "caption": "The little owl",
        "html": "",
        "image": {
          "camera": null,
          "file": {
            "added": "2026-01-01T00:00:00Z",
            "alt": "",
            "bookmarks": [],
            "exists": true,
            "folder": "00000000-0000-4000-8000-000000000000",
            "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
            "height": 1,
            "kind": "picture",
            "madeFrom": null,
            "name": "plate.png",
            "origin": "/data/plate.png",
            "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
            "references": [],
            "size": 70,
            "snippets": null,
            "width": 1
          },
          "pixels": null,
          "place": null,
          "shown": {
            "added": "2026-01-01T00:00:00Z",
            "alt": "",
            "bookmarks": [],
            "exists": true,
            "folder": "00000000-0000-4000-8000-000000000000",
            "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
            "height": 1,
            "kind": "picture",
            "madeFrom": null,
            "name": "plate.png",
            "origin": "/data/plate.png",
            "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
            "references": [],
            "size": 70,
            "snippets": null,
            "width": 1
          },
          "taken": null,
          "time": null,
          "turned": null
        },
        "kind": "image",
        "name": "owl.jpg",
        "src": "https://example.org/owl.jpg",
        "text": ""
      }
    ],
    "series": "",
    "text": "What it says.",
    "title": "An article",
    "url": "https://example.org/an-article",
    "when": "2026-01-01T00:00:00Z",
    "windows": []
  },
  {
    "alt": "",
    "app": "",
    "device": "",
    "doc": {
      "content": [
        {
          "content": [
            {
              "text": "A ",
              "type": "text"
            },
            {
              "marks": [
                {
                  "type": "strong"
                }
              ],
              "text": "bold",
              "type": "text"
            },
            {
              "text": " word.",
              "type": "text"
            }
          ],
          "type": "paragraph"
        }
      ],
      "type": "doc"
    },
    "files": [
      {
        "camera": null,
        "file": {
          "added": "2026-01-01T00:00:00Z",
          "alt": "",
          "bookmarks": [],
          "exists": true,
          "folder": "00000000-0000-4000-8000-000000000000",
          "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
          "height": 1,
          "kind": "picture",
          "madeFrom": null,
          "name": "plate.png",
          "origin": "/data/plate.png",
          "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
          "references": [],
          "size": 70,
          "snippets": null,
          "width": 1
        },
        "pixels": null,
        "place": null,
        "shown": {
          "added": "2026-01-01T00:00:00Z",
          "alt": "",
          "bookmarks": [],
          "exists": true,
          "folder": "00000000-0000-4000-8000-000000000000",
          "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
          "height": 1,
          "kind": "picture",
          "madeFrom": null,
          "name": "plate.png",
          "origin": "/data/plate.png",
          "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
          "references": [],
          "size": 70,
          "snippets": null,
          "width": 1
        },
        "taken": null,
        "time": null,
        "turned": null
      }
    ],
    "html": "",
    "id": "1763294400000-cdefghij",
    "image": null,
    "kind": "note",
    "meta": {},
    "parts": [],
    "series": "",
    "text": "A bold word.",
    "title": "",
    "url": "",
    "when": "2026-01-01T00:00:00Z",
    "windows": []
  },
  {
    "alt": "",
    "app": "Chrome",
    "device": "The phone",
    "doc": null,
    "files": [
      {
        "camera": null,
        "file": {
          "added": "2026-01-01T00:00:00Z",
          "alt": "",
          "bookmarks": [],
          "exists": true,
          "folder": "00000000-0000-4000-8000-000000000000",
          "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
          "height": 1,
          "kind": "picture",
          "madeFrom": null,
          "name": "plate.png",
          "origin": "/data/plate.png",
          "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
          "references": [],
          "size": 70,
          "snippets": null,
          "width": 1
        },
        "pixels": null,
        "place": null,
        "shown": {
          "added": "2026-01-01T00:00:00Z",
          "alt": "",
          "bookmarks": [],
          "exists": true,
          "folder": "00000000-0000-4000-8000-000000000000",
          "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
          "height": 1,
          "kind": "picture",
          "madeFrom": null,
          "name": "plate.png",
          "origin": "/data/plate.png",
          "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
          "references": [],
          "size": 70,
          "snippets": null,
          "width": 1
        },
        "taken": "2026-01-01T00:00:00Z",
        "time": null,
        "turned": null
      }
    ],
    "html": "",
    "id": "1763380800000-defghijk",
    "image": null,
    "kind": "shared",
    "meta": {},
    "parts": [],
    "series": "",
    "text": "\"What it says.\"",
    "title": "Including link: ",
    "url": "",
    "when": "2026-01-01T00:00:00Z",
    "windows": []
  }
];

export const firefoxSetup: notebook.FirefoxSetup = {
  "installed": false,
  "manifest": "/home/a/.mozilla/native-messaging-hosts/org.glaukopis.notebook.json",
  "other": "/opt/glaukopis-old/glaukopis",
  "system": false
};

export const noteWindowStart: notewindow.NoteWindowStart = {
  "settings": {
    "language": "nb",
    "theme": "dark"
  },
  "unsent": {
    "doc": {
      "content": [
        {
          "content": [
            {
              "text": "A ",
              "type": "text"
            },
            {
              "marks": [
                {
                  "type": "strong"
                }
              ],
              "text": "bold",
              "type": "text"
            },
            {
              "text": " word.",
              "type": "text"
            }
          ],
          "type": "paragraph"
        }
      ],
      "type": "doc"
    },
    "files": [
      {
        "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        "name": "plate.png"
      }
    ],
    "title": "A walk",
    "words": "A bold word."
  }
};

export const addedFiles: notewindow.AddedFiles = {
  "files": [
    {
      "extension": "png",
      "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "name": "plate.png",
      "size": 70,
      "width": 1
    },
    {
      "extension": "pdf",
      "hash": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "name": "letter.pdf",
      "size": 8,
      "width": null
    }
  ],
  "problems": [
    "large.bin is larger than 50 MB"
  ]
};

export const notesLook: notebook.NotesLook = {
  "attachments": 3,
  "kind": "obsidian",
  "name": "Vault",
  "notes": 12,
  "remarks": [
    "The notes written in Markdown are read by Pandoc."
  ]
};

export const readNotes: notebook.ReadNotes = {
  "notes": [
    {
      "attachments": [
        "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5"
      ],
      "blocks": [
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "Text with "
            },
            {
              "kind": "break"
            },
            {
              "kind": "text",
              "marks": {},
              "text": "Second"
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        },
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "☐ open"
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "item"
        },
        {
          "alt": "",
          "caption": [],
          "extension": "png",
          "file": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
          "id": "",
          "kind": "figure",
          "name": "plate.png",
          "numbered": false,
          "width": 40
        }
      ],
      "held": [
        {
          "camera": null,
          "file": {
            "added": "2026-01-01T00:00:00Z",
            "alt": "",
            "bookmarks": [],
            "exists": true,
            "folder": "00000000-0000-4000-8000-000000000000",
            "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
            "height": 1,
            "kind": "picture",
            "madeFrom": null,
            "name": "plate.png",
            "origin": "/data/plate.png",
            "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
            "references": [],
            "size": 70,
            "snippets": null,
            "width": 1
          },
          "pixels": {
            "height": 1,
            "width": 1
          },
          "place": null,
          "shown": {
            "added": "2026-01-01T00:00:00Z",
            "alt": "",
            "bookmarks": [],
            "exists": true,
            "folder": "00000000-0000-4000-8000-000000000000",
            "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
            "height": 1,
            "kind": "picture",
            "madeFrom": null,
            "name": "plate.png",
            "origin": "/data/plate.png",
            "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
            "references": [],
            "size": 70,
            "snippets": null,
            "width": 1
          },
          "taken": null,
          "time": "2026-01-01T00:00:00Z",
          "turned": null
        },
        {
          "camera": null,
          "file": {
            "added": "2026-01-01T00:00:00Z",
            "alt": "",
            "bookmarks": [],
            "exists": true,
            "folder": "00000000-0000-4000-8000-000000000000",
            "hash": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
            "height": 1,
            "kind": "picture",
            "madeFrom": null,
            "name": "plate.png",
            "origin": "/data/plate.png",
            "path": "attachments/4f/4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5/plate.png",
            "references": [],
            "size": 70,
            "snippets": null,
            "width": 1
          },
          "pixels": null,
          "place": null,
          "shown": null,
          "taken": null,
          "time": null,
          "turned": null
        }
      ],
      "key": "Inbox/First.md",
      "links": [
        "Notes/Second.md"
      ],
      "made": "2026-01-01T00:00:00Z",
      "name": "The first note",
      "source": {
        "title": "The first note",
        "url": "https://example.org/article"
      },
      "tags": [
        "alpha",
        "inline/tag"
      ]
    },
    {
      "attachments": [],
      "blocks": [
        {
          "content": [
            {
              "kind": "text",
              "marks": {},
              "text": "Plain."
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        }
      ],
      "held": [],
      "key": "Notes/Second.md",
      "links": [],
      "made": null,
      "name": "",
      "source": null,
      "tags": []
    }
  ],
  "problems": [
    "The note “Bad” could not be read."
  ]
};

export const trashed: projects.Trashed[] = [
  {
    "entry": "20260101T000000Z-wrath",
    "info": {
      "cited": [
        "reference"
      ],
      "created": "2026-01-01T00:00:00Z",
      "description": "",
      "folder": "00000000-0000-4000-8000-000000000000",
      "id": "00000000-0000-4000-8000-000000000000",
      "maps": [
        {
          "elements": 3,
          "id": "map",
          "name": "Wrath"
        }
      ],
      "modified": "2026-01-01T00:00:00Z",
      "name": "Wrath",
      "pictures": [
        "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5"
      ],
      "references": 1,
      "sources": {
        "active": null,
        "tabs": []
      },
      "words": 12
    }
  }
];

export const surface: surfaces.SurfaceInfo = {
  "created": "2026-01-01T00:00:00Z",
  "id": "s1",
  "modified": "2026-01-01T00:00:00Z",
  "name": "Letters to sort"
};

export const trashedSurfaces: surfaces.TrashedSurface[] = [
  {
    "entry": "20260101T000000Z_s1",
    "info": {
      "created": "2026-01-01T00:00:00Z",
      "id": "s1",
      "modified": "2026-01-01T00:00:00Z",
      "name": "Letters to sort"
    }
  }
];

export const surfaceUpdate: surfaces.SurfaceUpdate = {
  "id": "s1",
  "update": "AAA="
};

export const history: projects.HistoryEntry[] = [
  {
    "id": "20260101T000000Z",
    "size": 5,
    "time": "2026-01-01T00:00:00Z"
  }
];

export const place: projects.Place = {
  "x": 1.5,
  "y": -2.0
};

export const projectFileHead: projects.ProjectFileHead = {
  "manifest": {
    "app": "0.0.0",
    "description": "Of Achilles.",
    "format": 1,
    "name": "Wrath",
    "written": "2026-01-01T00:00:00Z"
  },
  "pictures": 1
};

export const foundWorks: projects.FoundWork[] = [
  {
    "file": {
      "authors": "Nagy",
      "container": "",
      "key": "nagy1979",
      "title": "The Best of the Achaeans: Concepts of the Hero",
      "type": "book",
      "year": "1979"
    },
    "finding": {
      "kind": "same"
    },
    "id": "00000000-0000-4000-8000-000000000000"
  },
  {
    "file": {
      "authors": "",
      "container": "",
      "key": "lord1960",
      "title": "The Singer of Tales",
      "type": "book",
      "year": ""
    },
    "finding": {
      "kind": "new"
    },
    "id": "another"
  },
  {
    "file": {
      "authors": "Nagy",
      "container": "",
      "key": "nagy1979",
      "title": "The Best of the Achaeans: Concepts of the Hero",
      "type": "book",
      "year": "1979"
    },
    "finding": {
      "kind": "differs",
      "library": {
        "authors": "Nagy",
        "container": "",
        "key": "nagy1979",
        "title": "The Best of the Achaeans: Concepts of the Hero",
        "type": "book",
        "year": "1979"
      }
    },
    "id": "x"
  },
  {
    "file": {
      "authors": "Nagy",
      "container": "",
      "key": "nagy1979",
      "title": "The Best of the Achaeans: Concepts of the Hero",
      "type": "book",
      "year": "1979"
    },
    "finding": {
      "certainty": "probable",
      "gains": [
        "doi"
      ],
      "id": "00000000-0000-4000-8000-000000000000",
      "kind": "alike",
      "library": {
        "authors": "Nagy",
        "container": "",
        "key": "nagy1979",
        "title": "The Best of the Achaeans: Concepts of the Hero",
        "type": "book",
        "year": "1979"
      },
      "merged": false,
      "reasons": [
        "doi",
        {
          "alike": {
            "author": "like",
            "title": "same",
            "year": "none"
          }
        }
      ]
    },
    "id": "y"
  }
];

export const settled: projects.FileSettlement = {
  "added": [
    "x"
  ],
  "changed": [],
  "problems": [
    "A remark."
  ],
  "settled": [
    {
      "from": "another",
      "reference": {
        "added": "2026-01-01T00:00:00Z",
        "attachments": [
          "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf"
        ],
        "collections": [
          "00000000-0000-4000-8000-000000000000"
        ],
        "fields": {
          "annotation": "Read again.",
          "date": "1979",
          "doi": "10.1/x",
          "isbn": "9780801823886",
          "keywords": "hero, epic",
          "location": "Baltimore",
          "publisher": "Johns Hopkins",
          "subtitle": "Concepts of the Hero",
          "title": "The Best of the Achaeans"
        },
        "files": [
          {
            "exists": true,
            "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
            "kind": "pdf",
            "name": "Nagy 1979 - The Best of the Achaeans.pdf",
            "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
            "size": 8
          }
        ],
        "id": "00000000-0000-4000-8000-000000000000",
        "key": "nagy1979",
        "modified": "2026-01-01T00:00:00Z",
        "names": {
          "author": [
            {
              "family": "Nagy",
              "given": "Gregory"
            }
          ],
          "editor": [
            {
              "family": "Else",
              "given": "Some"
            }
          ]
        },
        "summary": {
          "added": "2026-01-01T00:00:00Z",
          "attachments": 1,
          "authors": "Nagy",
          "authorsSort": "nagy gregory",
          "container": "",
          "hasNote": true,
          "id": "00000000-0000-4000-8000-000000000000",
          "key": "nagy1979",
          "modified": "2026-01-01T00:00:00Z",
          "publisher": "Johns Hopkins",
          "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
          "title": "The Best of the Achaeans: Concepts of the Hero",
          "translators": "",
          "type": "book",
          "year": "1979",
          "yearNumber": 1979
        },
        "type": "book"
      },
      "to": "00000000-0000-4000-8000-000000000000"
    },
    {
      "from": "x",
      "reference": null,
      "to": "x"
    }
  ]
};

export const readOrg: projects.ReadOrg = {
  "org": "* Wrath\n",
  "pictures": 0,
  "records": [
    {
      "fields": {
        "annotation": "Read again.",
        "date": "1979",
        "doi": "10.1/x",
        "isbn": "9780801823886",
        "keywords": "hero, epic",
        "location": "Baltimore",
        "publisher": "Johns Hopkins",
        "subtitle": "Concepts of the Hero",
        "title": "The Best of the Achaeans"
      },
      "id": "00000000-0000-4000-8000-000000000000",
      "key": "nagy1979",
      "names": {
        "author": [
          {
            "family": "Nagy",
            "given": "Gregory"
          }
        ],
        "editor": [
          {
            "family": "Else",
            "given": "Some"
          }
        ]
      },
      "type": "book"
    },
    {
      "fields": {
        "title": "The Singer of Tales"
      },
      "id": "another",
      "key": "lord1960",
      "names": {},
      "type": "book"
    }
  ]
};

export const lookupFound: sources.Found = {
  "failures": [
    "arXiv: export.arxiv.org could not be reached."
  ],
  "hits": [
    {
      "draft": {
        "fields": {
          "annotation": "Read again.",
          "date": "1979",
          "doi": "10.1/x",
          "isbn": "9780801823886",
          "keywords": "hero, epic",
          "location": "Baltimore",
          "publisher": "Johns Hopkins",
          "subtitle": "Concepts of the Hero",
          "title": "The Best of the Achaeans"
        },
        "key": "nagy1979",
        "names": {
          "author": [
            {
              "family": "Nagy",
              "given": "Gregory"
            }
          ],
          "editor": [
            {
              "family": "Else",
              "given": "Some"
            }
          ]
        },
        "type": "book"
      },
      "known": "00000000-0000-4000-8000-000000000000",
      "remarks": [
        "A remark."
      ],
      "source": "Crossref",
      "summary": {
        "authors": "Nagy",
        "container": "",
        "key": "nagy1979",
        "title": "The Best of the Achaeans: Concepts of the Hero",
        "type": "book",
        "year": "1979"
      },
      "url": "https://doi.org/10.1/x"
    }
  ],
  "query": {
    "kind": "doi",
    "value": "10.1/x"
  }
};

export const acknowledgements: sources.Acknowledgement[] = [
  {
    "service": "arXiv",
    "words": "Thank you to arXiv for use of its open access interoperability."
  }
];

export const zotero: sources.ZoteroInfo = {
  "attachments": 1,
  "collections": 1,
  "items": 2,
  "libraries": [
    {
      "id": 1,
      "items": 2,
      "kind": "user",
      "name": "My Library"
    }
  ],
  "path": "/data/Zotero",
  "warnings": [
    "A remark."
  ]
};

export const zoteroCollections: sources.ZoteroCollection[] = [
  {
    "items": 1,
    "key": "ABCD1234",
    "name": "Epic",
    "path": [
      "Greek",
      "Epic"
    ]
  }
];

export const importOutcome: library.ImportOutcome = {
  "added": [
    "00000000-0000-4000-8000-000000000000"
  ],
  "files": 1,
  "problems": [
    "A remark."
  ],
  "skipped": 1,
  "updated": []
};

export const foundProposals: found.Proposal[] = [
  {
    "end": 18,
    "items": [
      {
        "end": 17,
        "locator": "73",
        "start": 3,
        "suggestions": [
          {
            "reference": "00000000-0000-4000-8000-000000000000",
            "sure": "likely",
            "why": "Nagy, 1979"
          },
          {
            "reference": "00000000-0000-4000-8000-000000000000",
            "sure": "likely",
            "why": "Nagy, 1979"
          }
        ],
        "suppressAuthor": false,
        "words": "Nagy 1979"
      }
    ],
    "mode": "intext",
    "passage": "p1",
    "start": 3
  }
];

export const suggestions: found.Suggestion[][] = [
  [
    {
      "reference": "00000000-0000-4000-8000-000000000000",
      "sure": "certain",
      "why": "the same citation key"
    }
  ]
];

export const madeSearchable: ocr.MadeSearchable = {
  "failed": [
    [
      3,
      "A remark."
    ]
  ],
  "file": {
    "exists": true,
    "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
    "kind": "pdf",
    "name": "Nagy 1979 - The Best of the Achaeans.pdf",
    "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
    "size": 8
  },
  "poorly": [
    2
  ],
  "read": 2,
  "reference": {
    "added": "2026-01-01T00:00:00Z",
    "attachments": [
      "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf"
    ],
    "collections": [
      "00000000-0000-4000-8000-000000000000"
    ],
    "fields": {
      "annotation": "Read again.",
      "date": "1979",
      "doi": "10.1/x",
      "isbn": "9780801823886",
      "keywords": "hero, epic",
      "location": "Baltimore",
      "publisher": "Johns Hopkins",
      "subtitle": "Concepts of the Hero",
      "title": "The Best of the Achaeans"
    },
    "files": [
      {
        "exists": true,
        "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
        "kind": "pdf",
        "name": "Nagy 1979 - The Best of the Achaeans.pdf",
        "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
        "size": 8
      }
    ],
    "id": "00000000-0000-4000-8000-000000000000",
    "key": "nagy1979",
    "modified": "2026-01-01T00:00:00Z",
    "names": {
      "author": [
        {
          "family": "Nagy",
          "given": "Gregory"
        }
      ],
      "editor": [
        {
          "family": "Else",
          "given": "Some"
        }
      ]
    },
    "summary": {
      "added": "2026-01-01T00:00:00Z",
      "attachments": 1,
      "authors": "Nagy",
      "authorsSort": "nagy gregory",
      "container": "",
      "hasNote": true,
      "id": "00000000-0000-4000-8000-000000000000",
      "key": "nagy1979",
      "modified": "2026-01-01T00:00:00Z",
      "publisher": "Johns Hopkins",
      "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
      "title": "The Best of the Achaeans: Concepts of the Hero",
      "translators": "",
      "type": "book",
      "year": "1979",
      "yearNumber": 1979
    },
    "type": "book"
  },
  "remapped": 1,
  "withText": 1
};

export const madeBook: ocr.MadeBook = {
  "failed": 1,
  "file": {
    "added": "2026-01-01T00:00:00Z",
    "alt": "",
    "bookmarks": [],
    "exists": true,
    "folder": null,
    "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
    "height": null,
    "kind": "pdf",
    "madeFrom": null,
    "name": "Nagy 1979 - The Best of the Achaeans.pdf",
    "origin": null,
    "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
    "references": [
      {
        "added": "2026-01-01T00:00:00Z",
        "attachments": 1,
        "authors": "Nagy",
        "authorsSort": "nagy gregory",
        "container": "",
        "hasNote": true,
        "id": "00000000-0000-4000-8000-000000000000",
        "key": "nagy1979",
        "modified": "2026-01-01T00:00:00Z",
        "publisher": "Johns Hopkins",
        "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
        "title": "The Best of the Achaeans: Concepts of the Hero",
        "translators": "",
        "type": "book",
        "year": "1979",
        "yearNumber": 1979
      }
    ],
    "size": 8,
    "snippets": null,
    "width": null
  },
  "leftOut": 1,
  "pages": 3,
  "read": 2,
  "withWords": true
};

export const synced: files.Synced = {
  "fetched": 0,
  "problems": [
    "A remark."
  ],
  "sent": 1
};

export const pagePictures: ocr.PagePicture[] = [
  {
    "failed": null,
    "number": 1,
    "picture": "data:image/png;base64,iVBORw0KGgo="
  },
  {
    "failed": "A remark.",
    "number": 2,
    "picture": null
  }
];

export const fileFacts: viewer.FileFacts = {
  "labels": [
    "i",
    "1"
  ],
  "locked": false,
  "name": "nagy.pdf",
  "outline": [
    {
      "depth": 1,
      "page": 2,
      "title": "Introduction"
    }
  ],
  "pages": 2,
  "picture": false,
  "sizes": [
    [
      595.0,
      842.0
    ],
    [
      842.0,
      595.0
    ]
  ]
};

export const pageLines: viewer.PageLines = {
  "height": 842.0,
  "label": "i",
  "lines": [
    {
      "bottom": 102.0,
      "left": 72.0,
      "right": 300.25,
      "text": "A line.",
      "top": 90.5
    }
  ],
  "number": 1,
  "width": 595.0
};

export const rendered: math.Rendered[] = [
  {
    "mathml": "<math/>",
    "problem": null
  },
  {
    "mathml": null,
    "problem": "A remark."
  }
];

export const sheets: tables.Sheet[] = [
  {
    "name": "Sheet",
    "rows": [
      [
        "a",
        "b"
      ]
    ]
  },
  {
    "name": "Empty",
    "problem": "A remark.",
    "rows": []
  }
];

export const server: sharing.ServerInfo = {
  "encrypted": true,
  "passwordRequired": false,
  "protocol": 1,
  "server": "https://example.org",
  "version": "0.0.0"
};

export const invitation: sharing.Invitation = {
  "code": "ABCD-EFGH-JKMN",
  "created": 1,
  "expires": 2,
  "hash": "abc",
  "id": "i1",
  "label": "For a friend",
  "open": true,
  "used": 0,
  "usesLeft": null
};

export const room: sharing.Room = {
  "created": 1,
  "invitations": [
    {
      "created": 1,
      "expires": 2,
      "hash": "abc",
      "id": "i1",
      "label": "For a friend",
      "open": true,
      "used": 0,
      "usesLeft": null
    }
  ],
  "members": [
    {
      "id": "m1",
      "joined": 1,
      "lastSeen": 2,
      "name": "Some One",
      "present": false
    }
  ],
  "name": "Wrath",
  "ownerPresent": true,
  "role": "owner",
  "room": "r1",
  "you": null
};

export const readInvitation: sharing.ReadInvitation = {
  "code": "ABCD-EFGH-JKMN",
  "server": "https://example.org"
};

export const ticket: sharing.SharingTicket = {
  "url": "wss://example.org/rooms/r1/socket?ticket=t"
};

export const syncStatus: sync.SyncStatus = {
  "last": "2026-01-01T00:00:00Z",
  "name": "The desk",
  "on": true,
  "problem": "A remark.",
  "server": "https://example.org",
  "state": "idle",
  "waiting": false
};

export const syncHome: sync.SyncHome = {
  "codes": [
    {
      "created": 1700000000,
      "expires": 1700003600,
      "id": "c1"
    }
  ],
  "devices": [
    {
      "id": "d1",
      "joined": 1700000000,
      "lastSeen": 1700000500,
      "name": "The desk",
      "you": true
    }
  ],
  "usedBytes": 12
};

export const syncCode: sync.SyncCode = {
  "code": "ABCD-EFGH-JKMN",
  "expires": 1700003600
};

export const apart: sync.Apart = {
  "kept": "kept.bin",
  "moment": "AAA=",
  "time": 1700000000000
};

export const projectApart: sync.ProjectApart = {
  "id": "p1",
  "name": "The Iliad"
};

export const pagesOf: documents.PagesOf = {
  "count": 2,
  "pages": [
    {
      "number": 1,
      "svg": "<svg/>",
      "texts": [
        {
          "baseline": 100.5,
          "size": 11.0,
          "text": "Wrath",
          "width": 40.25,
          "x": 72.0
        }
      ]
    }
  ]
};

export const printPages: documents.PrintPage[] = [
  {
    "number": 1,
    "svg": "<svg/>"
  }
];

export const paper: printing.Paper = {
  "height": 841.89,
  "width": 595.28
};

export const exportedDocument: documents.Exported = {
  "also": [
    "/data/wrath.bib"
  ],
  "missing": [],
  "path": "/data/wrath.pdf",
  "warnings": [
    "A remark."
  ]
};

export const styleFound: documents.StyleFound[] = [
  {
    "fields": [
      "psychology"
    ],
    "id": "apa",
    "installed": false,
    "kind": "author-date",
    "parent": null,
    "title": "American Psychological Association"
  }
];

export const wordsFiles: words.WordsFile[] = [
  {
    "name": "common.ftl",
    "text": "a = A\n"
  }
];

export const ownWords: words.OwnWordsOf[] = [
  {
    "files": [
      {
        "name": "common.ftl",
        "text": "a = A\n"
      }
    ],
    "tag": "nb"
  }
];

export const leftOut: words.LeftOut[] = [
  {
    "file": "common.ftl",
    "id": "a",
    "language": "nb",
    "why": "A remark."
  }
];

export const installed: languages.InstalledLanguage[] = [
  {
    "kind": "spelling",
    "language": "nb-NO",
    "licence": "GPL",
    "name": "nb_NO",
    "source": "https://example.org",
    "title": "Norsk bokmål",
    "version": "2026.10.06"
  }
];

export const offer: languages.LanguageOffer = {
  "packages": [
    {
      "file": "ocr-nor-4.1.zip",
      "kind": "ocr",
      "language": "nb",
      "licence": "Apache-2.0",
      "name": "nor",
      "sha256": "ab",
      "size": 1000,
      "source": "tessdata",
      "title": "Norsk",
      "version": "4.1"
    }
  ],
  "server": "https://example.org/glaukopis/"
};

export const dictionaries: spelling.Dictionary[] = [
  {
    "dir": "/data/languages",
    "name": "nb_NO",
    "source": "imported",
    "tag": "nb-NO"
  }
];

export const checking: spelling.Checking = {
  "dictionaries": [
    {
      "dir": "/data/languages",
      "name": "nb_NO",
      "source": "imported",
      "tag": "nb-NO"
    }
  ],
  "script": "Latn",
  "words": "nb"
};

export const filesRemoved: files.FilesRemoved = {
  "files": 2,
  "folders": 1
};

export const namedFiles: files.NamedFiles = {
  "files": [
    {
      "added": "2026-01-01T00:00:00Z",
      "alt": "",
      "bookmarks": [],
      "exists": true,
      "folder": null,
      "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
      "height": null,
      "kind": "pdf",
      "madeFrom": null,
      "name": "Nagy 1979 - The Best of the Achaeans.pdf",
      "origin": null,
      "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
      "references": [
        {
          "added": "2026-01-01T00:00:00Z",
          "attachments": 1,
          "authors": "Nagy",
          "authorsSort": "nagy gregory",
          "container": "",
          "hasNote": true,
          "id": "00000000-0000-4000-8000-000000000000",
          "key": "nagy1979",
          "modified": "2026-01-01T00:00:00Z",
          "publisher": "Johns Hopkins",
          "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
          "title": "The Best of the Achaeans: Concepts of the Hero",
          "translators": "",
          "type": "book",
          "year": "1979",
          "yearNumber": 1979
        }
      ],
      "size": 8,
      "snippets": null,
      "width": null
    }
  ],
  "kept": 1
};

export const editFacts: files.EditFacts = {
  "editable": true,
  "ending": "jpg",
  "height": 4000,
  "tooLarge": false,
  "width": 3000
};

export const editFold: files.Fold = {
  "at": 0.46,
  "confidence": 0.9,
  "sure": true
};

export const imageFolds: splitting.ImageFold[] = [
  {
    "angle": -32,
    "fold": {
      "at": 0.46,
      "confidence": 0.9,
      "sure": true
    },
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "height": 1600,
    "width": 2400
  },
  {
    "angle": 0,
    "fold": null,
    "hash": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "height": null,
    "width": null
  }
];

export const imageSplits: splitting.ImageSplit[] = [
  {
    "halves": [
      {
        "added": "2026-01-01T00:00:00Z",
        "alt": "",
        "bookmarks": [],
        "exists": true,
        "folder": null,
        "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
        "height": null,
        "kind": "pdf",
        "madeFrom": null,
        "name": "Nagy 1979 - The Best of the Achaeans.pdf",
        "origin": null,
        "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
        "references": [
          {
            "added": "2026-01-01T00:00:00Z",
            "attachments": 1,
            "authors": "Nagy",
            "authorsSort": "nagy gregory",
            "container": "",
            "hasNote": true,
            "id": "00000000-0000-4000-8000-000000000000",
            "key": "nagy1979",
            "modified": "2026-01-01T00:00:00Z",
            "publisher": "Johns Hopkins",
            "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
            "title": "The Best of the Achaeans: Concepts of the Hero",
            "translators": "",
            "type": "book",
            "year": "1979",
            "yearNumber": 1979
          }
        ],
        "size": 8,
        "snippets": null,
        "width": null
      },
      {
        "added": "2026-01-01T00:00:00Z",
        "alt": "",
        "bookmarks": [],
        "exists": true,
        "folder": null,
        "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
        "height": null,
        "kind": "pdf",
        "madeFrom": null,
        "name": "Nagy 1979 - The Best of the Achaeans.pdf",
        "origin": null,
        "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
        "references": [
          {
            "added": "2026-01-01T00:00:00Z",
            "attachments": 1,
            "authors": "Nagy",
            "authorsSort": "nagy gregory",
            "container": "",
            "hasNote": true,
            "id": "00000000-0000-4000-8000-000000000000",
            "key": "nagy1979",
            "modified": "2026-01-01T00:00:00Z",
            "publisher": "Johns Hopkins",
            "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
            "title": "The Best of the Achaeans: Concepts of the Hero",
            "translators": "",
            "type": "book",
            "year": "1979",
            "yearNumber": 1979
          }
        ],
        "size": 8,
        "snippets": null,
        "width": null
      }
    ],
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "straightened": null
  },
  {
    "halves": null,
    "hash": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "straightened": {
      "added": "2026-01-01T00:00:00Z",
      "alt": "",
      "bookmarks": [],
      "exists": true,
      "folder": null,
      "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
      "height": null,
      "kind": "pdf",
      "madeFrom": null,
      "name": "Nagy 1979 - The Best of the Achaeans.pdf",
      "origin": null,
      "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
      "references": [
        {
          "added": "2026-01-01T00:00:00Z",
          "attachments": 1,
          "authors": "Nagy",
          "authorsSort": "nagy gregory",
          "container": "",
          "hasNote": true,
          "id": "00000000-0000-4000-8000-000000000000",
          "key": "nagy1979",
          "modified": "2026-01-01T00:00:00Z",
          "publisher": "Johns Hopkins",
          "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
          "title": "The Best of the Achaeans: Concepts of the Hero",
          "translators": "",
          "type": "book",
          "year": "1979",
          "yearNumber": 1979
        }
      ],
      "size": 8,
      "snippets": null,
      "width": null
    }
  },
  {
    "halves": null,
    "hash": "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    "straightened": null
  }
];

export const imageEdits: splitting.ImageEdited[] = [
  {
    "file": {
      "added": "2026-01-01T00:00:00Z",
      "alt": "",
      "bookmarks": [],
      "exists": true,
      "folder": null,
      "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
      "height": null,
      "kind": "pdf",
      "madeFrom": null,
      "name": "Nagy 1979 - The Best of the Achaeans.pdf",
      "origin": null,
      "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
      "references": [
        {
          "added": "2026-01-01T00:00:00Z",
          "attachments": 1,
          "authors": "Nagy",
          "authorsSort": "nagy gregory",
          "container": "",
          "hasNote": true,
          "id": "00000000-0000-4000-8000-000000000000",
          "key": "nagy1979",
          "modified": "2026-01-01T00:00:00Z",
          "publisher": "Johns Hopkins",
          "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
          "title": "The Best of the Achaeans: Concepts of the Hero",
          "translators": "",
          "type": "book",
          "year": "1979",
          "yearNumber": 1979
        }
      ],
      "size": 8,
      "snippets": null,
      "width": null
    },
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
  },
  {
    "file": null,
    "hash": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
  }
];

export const editSkew: files.Skew = {
  "angle": -32,
  "confidence": 0.9,
  "sure": true
};

export const editSplit: files.FileView[] = [
  {
    "added": "2026-01-01T00:00:00Z",
    "alt": "",
    "bookmarks": [],
    "exists": true,
    "folder": null,
    "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
    "height": null,
    "kind": "pdf",
    "madeFrom": null,
    "name": "Nagy 1979 - The Best of the Achaeans.pdf",
    "origin": null,
    "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
    "references": [
      {
        "added": "2026-01-01T00:00:00Z",
        "attachments": 1,
        "authors": "Nagy",
        "authorsSort": "nagy gregory",
        "container": "",
        "hasNote": true,
        "id": "00000000-0000-4000-8000-000000000000",
        "key": "nagy1979",
        "modified": "2026-01-01T00:00:00Z",
        "publisher": "Johns Hopkins",
        "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
        "title": "The Best of the Achaeans: Concepts of the Hero",
        "translators": "",
        "type": "book",
        "year": "1979",
        "yearNumber": 1979
      }
    ],
    "size": 8,
    "snippets": null,
    "width": null
  },
  {
    "added": "2026-01-01T00:00:00Z",
    "alt": "",
    "bookmarks": [],
    "exists": true,
    "folder": null,
    "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
    "height": null,
    "kind": "pdf",
    "madeFrom": null,
    "name": "Nagy 1979 - The Best of the Achaeans.pdf",
    "origin": null,
    "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
    "references": [
      {
        "added": "2026-01-01T00:00:00Z",
        "attachments": 1,
        "authors": "Nagy",
        "authorsSort": "nagy gregory",
        "container": "",
        "hasNote": true,
        "id": "00000000-0000-4000-8000-000000000000",
        "key": "nagy1979",
        "modified": "2026-01-01T00:00:00Z",
        "publisher": "Johns Hopkins",
        "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
        "title": "The Best of the Achaeans: Concepts of the Hero",
        "translators": "",
        "type": "book",
        "year": "1979",
        "yearNumber": 1979
      }
    ],
    "size": 8,
    "snippets": null,
    "width": null
  }
];

export const smallerEstimate: files.SmallerEstimate = {
  "about": 6000000,
  "before": 48000000,
  "images": 120
};

export const madeSmaller: files.MadeSmaller = {
  "after": 6000000,
  "before": 48000000,
  "changed": 118,
  "file": {
    "added": "2026-01-01T00:00:00Z",
    "alt": "",
    "bookmarks": [],
    "exists": true,
    "folder": null,
    "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
    "height": null,
    "kind": "pdf",
    "madeFrom": null,
    "name": "Nagy 1979 - The Best of the Achaeans.pdf",
    "origin": null,
    "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
    "references": [
      {
        "added": "2026-01-01T00:00:00Z",
        "attachments": 1,
        "authors": "Nagy",
        "authorsSort": "nagy gregory",
        "container": "",
        "hasNote": true,
        "id": "00000000-0000-4000-8000-000000000000",
        "key": "nagy1979",
        "modified": "2026-01-01T00:00:00Z",
        "publisher": "Johns Hopkins",
        "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
        "title": "The Best of the Achaeans: Concepts of the Hero",
        "translators": "",
        "type": "book",
        "year": "1979",
        "yearNumber": 1979
      }
    ],
    "size": 8,
    "snippets": null,
    "width": null
  },
  "images": 120,
  "leftAsTheyAre": 2,
  "new": true
};

export const pdfHolds: files.PdfHolds = {
  "always": 120000,
  "before": 84000000,
  "filled": false,
  "kinds": [
    {
      "bytes": 2400,
      "count": 1,
      "kind": "repeated",
      "ticked": false
    },
    {
      "bytes": 6000,
      "count": 25,
      "kind": "links",
      "ticked": false
    },
    {
      "bytes": 4000,
      "count": 2,
      "kind": "about",
      "ticked": false
    },
    {
      "bytes": 90000,
      "count": 37,
      "kind": "programs",
      "ticked": true
    },
    {
      "bytes": 3000000,
      "count": 622,
      "kind": "unseen",
      "ticked": false
    }
  ],
  "pages": 627,
  "repeated": [
    {
      "bytes": 2400,
      "height": 70,
      "key": "12 0",
      "pages": 625,
      "picture": "iVBORw0KGgo=",
      "width": 580
    }
  ],
  "signed": false
};

export const pdfThings: files.PdfThings = {
  "kind": "comments",
  "things": [
    {
      "bytes": null,
      "depth": 0,
      "name": "Reader",
      "page": 3,
      "picture": null,
      "place": {
        "height": 0.05000000074505806,
        "left": 0.10000000149011612,
        "top": 0.25,
        "width": 0.5
      },
      "text": "See the second chapter",
      "to": null,
      "what": "highlight"
    },
    {
      "bytes": 2000,
      "depth": 1,
      "name": null,
      "page": null,
      "picture": null,
      "place": null,
      "text": null,
      "to": 12,
      "what": "page"
    }
  ],
  "total": 2
};

export const copiedWithout: files.CopiedWithout = {
  "after": 83800000,
  "before": 84000000,
  "file": {
    "added": "2026-01-01T00:00:00Z",
    "alt": "",
    "bookmarks": [],
    "exists": true,
    "folder": null,
    "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
    "height": null,
    "kind": "pdf",
    "madeFrom": null,
    "name": "Nagy 1979 - The Best of the Achaeans.pdf",
    "origin": null,
    "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
    "references": [
      {
        "added": "2026-01-01T00:00:00Z",
        "attachments": 1,
        "authors": "Nagy",
        "authorsSort": "nagy gregory",
        "container": "",
        "hasNote": true,
        "id": "00000000-0000-4000-8000-000000000000",
        "key": "nagy1979",
        "modified": "2026-01-01T00:00:00Z",
        "publisher": "Johns Hopkins",
        "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
        "title": "The Best of the Achaeans: Concepts of the Hero",
        "translators": "",
        "type": "book",
        "year": "1979",
        "yearNumber": 1979
      }
    ],
    "size": 8,
    "snippets": null,
    "width": null
  },
  "new": true
};

export const smallerEstimates: files.FileEach<files.SmallerEstimate>[] = [
  {
    "failed": null,
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "index": 0,
    "value": {
      "about": 6000000,
      "before": 48000000,
      "images": 120
    }
  },
  {
    "failed": "The PDF is locked.",
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "index": 1,
    "value": null
  }
];

export const madeSmallerMany: files.FileEach<files.MadeSmaller>[] = [
  {
    "failed": null,
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "index": 0,
    "value": {
      "after": 6000000,
      "before": 48000000,
      "changed": 118,
      "file": {
        "added": "2026-01-01T00:00:00Z",
        "alt": "",
        "bookmarks": [],
        "exists": true,
        "folder": null,
        "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
        "height": null,
        "kind": "pdf",
        "madeFrom": null,
        "name": "Nagy 1979 - The Best of the Achaeans.pdf",
        "origin": null,
        "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
        "references": [
          {
            "added": "2026-01-01T00:00:00Z",
            "attachments": 1,
            "authors": "Nagy",
            "authorsSort": "nagy gregory",
            "container": "",
            "hasNote": true,
            "id": "00000000-0000-4000-8000-000000000000",
            "key": "nagy1979",
            "modified": "2026-01-01T00:00:00Z",
            "publisher": "Johns Hopkins",
            "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
            "title": "The Best of the Achaeans: Concepts of the Hero",
            "translators": "",
            "type": "book",
            "year": "1979",
            "yearNumber": 1979
          }
        ],
        "size": 8,
        "snippets": null,
        "width": null
      },
      "images": 120,
      "leftAsTheyAre": 2,
      "new": true
    }
  },
  {
    "failed": "The PDF is locked.",
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "index": 1,
    "value": null
  }
];

export const pdfHoldsMany: files.FileEach<files.PdfHolds>[] = [
  {
    "failed": null,
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "index": 0,
    "value": {
      "always": 120000,
      "before": 84000000,
      "filled": false,
      "kinds": [
        {
          "bytes": 2400,
          "count": 1,
          "kind": "repeated",
          "ticked": false
        },
        {
          "bytes": 6000,
          "count": 25,
          "kind": "links",
          "ticked": false
        },
        {
          "bytes": 4000,
          "count": 2,
          "kind": "about",
          "ticked": false
        },
        {
          "bytes": 90000,
          "count": 37,
          "kind": "programs",
          "ticked": true
        },
        {
          "bytes": 3000000,
          "count": 622,
          "kind": "unseen",
          "ticked": false
        }
      ],
      "pages": 627,
      "repeated": [
        {
          "bytes": 2400,
          "height": 70,
          "key": "12 0",
          "pages": 625,
          "picture": "iVBORw0KGgo=",
          "width": 580
        }
      ],
      "signed": false
    }
  },
  {
    "failed": "The PDF is locked.",
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "index": 1,
    "value": null
  }
];

export const copiedWithoutMany: files.FileEach<files.CopiedWithout>[] = [
  {
    "failed": null,
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "index": 0,
    "value": {
      "after": 83800000,
      "before": 84000000,
      "file": {
        "added": "2026-01-01T00:00:00Z",
        "alt": "",
        "bookmarks": [],
        "exists": true,
        "folder": null,
        "hash": "e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e",
        "height": null,
        "kind": "pdf",
        "madeFrom": null,
        "name": "Nagy 1979 - The Best of the Achaeans.pdf",
        "origin": null,
        "path": "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf",
        "references": [
          {
            "added": "2026-01-01T00:00:00Z",
            "attachments": 1,
            "authors": "Nagy",
            "authorsSort": "nagy gregory",
            "container": "",
            "hasNote": true,
            "id": "00000000-0000-4000-8000-000000000000",
            "key": "nagy1979",
            "modified": "2026-01-01T00:00:00Z",
            "publisher": "Johns Hopkins",
            "search": "gregory nagy some else the best of the achaeans concepts of the hero  johns hopkins baltimore hero epic 10 1 x 9780801823886 read again 1979 nagy1979",
            "title": "The Best of the Achaeans: Concepts of the Hero",
            "translators": "",
            "type": "book",
            "year": "1979",
            "yearNumber": 1979
          }
        ],
        "size": 8,
        "snippets": null,
        "width": null
      },
      "new": true
    }
  },
  {
    "failed": "The PDF is locked.",
    "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "index": 1,
    "value": null
  }
];

export const filesProgress: backend.Told<files.FilesProgress> = {
  "done": 1,
  "name": "nagy.pdf",
  "ticket": "t",
  "total": 3
};

export const pdfsProgress: backend.Told<sources.PdfsProgress> = {
  "done": 1,
  "name": "nagy.pdf",
  "ticket": "t",
  "total": 3
};

export const ocrProgress: backend.Told<ocr.Progress> = {
  "done": 1,
  "page": 2,
  "ticket": "t",
  "total": 3
};

export const notesProgress: backend.Told<backend.Count> = {
  "done": 1,
  "name": "nagy.pdf",
  "ticket": "t",
  "total": 3
};

export const filesEach: backend.Told<files.FileEach<files.SmallerEstimate>> = {
  "failed": null,
  "hash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "index": 0,
  "ticket": "t",
  "value": {
    "about": 6000000,
    "before": 48000000,
    "images": 120
  }
};
