// Made by the test `contract` in src-tauri/src/contract.rs: what the Rust side
// sends, as it sends it, typed as the interface declares it. The type check
// fails where the two differ. Not to be changed by hand: run the tests.

import type * as library from './library';
import type * as ocr from './ocr';
import type * as imported from './imported';
import type * as files from './files';
import type * as projects from './projects';
import type * as documents from './documents';
import type * as design from './design';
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
import type * as pages from './pages';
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

export const kept: library.Kept[] = [
  {
    "added": "2026-01-01T00:00:00Z",
    "attachments": [
      "attachments/e1/e16fa5d9b51928755db85b917f0297babaf22c7a47e97d9212adab56e61ba04e/Nagy 1979 - The Best of the Achaeans.pdf"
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
  }
];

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
        "space": false,
        "text": "A",
        "top": 120.0,
        "width": 20.0
      },
      {
        "confidence": 41.5,
        "height": 30.5,
        "left": 120.0,
        "line": false,
        "space": true,
        "text": "paragnaph",
        "top": 120.0,
        "width": 160.0
      },
      {
        "confidence": null,
        "height": 30.5,
        "left": 90.5,
        "line": true,
        "space": false,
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
    "captions": [],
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
  "captions": [],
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
  "numberings": [
    {
      "id": "lines-right",
      "name": "Lines",
      "numbers": "places",
      "position": "right"
    },
    {
      "id": "pages",
      "name": "Pages",
      "numbers": "places",
      "position": "text"
    }
  ],
  "pictures": [],
  "remarks": [],
  "sections": [
    {
      "blocks": [
        {
          "content": [
            {
              "kind": "place",
              "numbering": "pages",
              "said": {
                "number": "1"
              }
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
              "kind": "place",
              "numbering": "pages",
              "said": {
                "number": "2"
              }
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
              "kind": "place",
              "numbering": "lines-right",
              "said": {
                "number": "4"
              }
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
              "kind": "place",
              "numbering": "lines-right",
              "said": {
                "number": "8"
              }
            },
            {
              "kind": "text",
              "marks": {},
              "text": "and an eighth with a number beside it once more."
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
              "kind": "place",
              "numbering": "pages",
              "said": {
                "number": "3"
              }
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
              "kind": "place",
              "numbering": "pages",
              "said": {
                "number": "4"
              }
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
  "fonts": [
    "0000000000000000000000000000000000000000000000000000000000000000"
  ],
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
  "profiles": [
    "1111111111111111111111111111111111111111111111111111111111111111"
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

export const designShown: design.DesignShown = {
  "equations": "center",
  "figures": {
    "around": false,
    "stand": "center"
  },
  "kinds": {
    "caption-number": {
      "bold": true
    },
    "character": {
      "caps": "upper"
    },
    "direction": {
      "italic": true
    },
    "foreign": {
      "italic": true
    },
    "headword": {
      "bold": true
    },
    "item": {
      "signs": [
        {
          "before": "•"
        },
        {
          "before": "–"
        }
      ]
    },
    "numbered": {
      "signs": [
        {
          "after": ".",
          "before": "",
          "form": "1"
        },
        {
          "after": ".",
          "before": "",
          "form": "a"
        },
        {
          "after": ".",
          "before": "",
          "form": "i"
        }
      ]
    },
    "scene": {
      "bold": true,
      "caps": "upper"
    },
    "speaker": {
      "caps": "small"
    },
    "term": {
      "italic": true
    },
    "title": {
      "italic": true
    },
    "todo": {
      "signs": [
        {
          "before": "☐"
        }
      ]
    },
    "transition": {
      "caps": "upper"
    }
  },
  "letters": 70.33904761904762,
  "lines": {
    "bold": true,
    "columns": false,
    "foot": true,
    "head": true,
    "rows": false,
    "sides": false,
    "top": true
  },
  "numberings": [
    {
      "again": {
        "at": "chapters"
      },
      "begin": "3",
      "chosen": true,
      "distance": 12.5,
      "empty": true,
      "every": 10.0,
      "first": "always",
      "form": "1",
      "fromParagraph": true,
      "id": "lines",
      "kinds": {
        "note": true,
        "text": false
      },
      "look": {
        "italic": true
      },
      "name": "Verse",
      "numbers": "lines",
      "position": "outer",
      "refers": "%n",
      "step": 2.0,
      "text": "%{chapters}.%n"
    },
    {
      "id": "chapters",
      "numbers": "passages"
    }
  ],
  "pages": {
    "font": "Libertinus Serif",
    "height": 297.0,
    "lineSpacing": 1.2,
    "paper": "a4",
    "size": 10.5,
    "width": 210.0
  },
  "step": 14.0,
  "styles": [
    "abstract",
    "action",
    "attribution",
    "attribution-after-epigraph",
    "attribution-after-quote",
    "break",
    "byline",
    "caption",
    "caption-after-equation",
    "cell",
    "cell-head",
    "character",
    "code",
    "contents",
    "contents-1",
    "contents-2",
    "contents-3",
    "continued",
    "copyright",
    "dedication",
    "dialogue",
    "direction",
    "endnote",
    "endnote-apart",
    "epigraph",
    "equation",
    "figure",
    "gloss",
    "half-title",
    "heading",
    "heading-1",
    "heading-2",
    "heading-3",
    "heading-4",
    "heading-appendix",
    "headword",
    "item",
    "item-2",
    "keywords",
    "line",
    "line-after-speaker",
    "list-of-figures",
    "list-of-tables",
    "note",
    "note-apart",
    "notes-name",
    "notes-title",
    "numbered",
    "numbered-2",
    "numbered-3",
    "own-page",
    "parenthetical",
    "quote",
    "reference",
    "running",
    "scene",
    "speaker",
    "standfirst",
    "table",
    "table-caption",
    "text",
    "text-after-title-page",
    "title-page",
    "title-page-affiliation",
    "title-page-authors",
    "title-page-date",
    "title-page-roles",
    "title-page-subtitle",
    "title-page-title",
    "todo",
    "todo-done",
    "transition"
  ],
  "tables": {
    "around": false,
    "stand": "center"
  },
  "verse": {
    "acrossGap": 12.0,
    "besideGap": 42.5,
    "numbersGap": 12.0
  }
};

export const designNumbers: design.DesignNumbers = {
  "elements": {
    "e": {
      "called": "1",
      "number": "1",
      "whole": "1"
    }
  },
  "fields": {},
  "is": {
    "c": "contents"
  },
  "made": {
    "c": [
      {
        "element": "e",
        "level": 1,
        "words": "1 x"
      }
    ]
  },
  "notes": {
    "anew": [],
    "at": "foot"
  },
  "things": {
    "f": {
      "called": "Figure",
      "number": "",
      "whole": ""
    }
  },
  "unprinted": []
};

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

export const kinds: documents.KindEntry[] = [
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "text",
    "plain": true,
    "style": "Body Text",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "quote",
    "id": "quote",
    "plain": false,
    "style": "Block Text",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": "quote",
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "epigraph",
    "plain": false,
    "style": "Epigraph",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": "quote",
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "attribution",
    "plain": false,
    "style": "Attribution",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "lines",
    "id": "line",
    "plain": false,
    "style": "Line",
    "unprinted": false,
    "words": false
  },
  {
    "among": true,
    "basedOn": null,
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "speaker",
    "plain": false,
    "style": "Speaker",
    "unprinted": false,
    "words": true
  },
  {
    "among": true,
    "basedOn": null,
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "direction",
    "plain": false,
    "style": "Stage Direction",
    "unprinted": false,
    "words": true
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "scene",
    "plain": false,
    "style": "Scene Heading",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "action",
    "plain": false,
    "style": "Action",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "character",
    "plain": false,
    "style": "Character",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "dialogue",
    "plain": false,
    "style": "Dialogue",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "parenthetical",
    "plain": false,
    "style": "Parenthetical",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "none",
    "id": "transition",
    "plain": false,
    "style": "Transition",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "glossary",
    "id": "headword",
    "plain": false,
    "style": "Headword",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "glossary",
    "id": "gloss",
    "plain": false,
    "style": "Gloss",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "list",
    "id": "item",
    "plain": false,
    "style": "",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "list",
    "id": "numbered",
    "plain": false,
    "style": "",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "list",
    "id": "todo",
    "plain": false,
    "style": "",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "caption",
    "plain": false,
    "style": "Caption",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": "caption",
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "table-caption",
    "plain": false,
    "style": "Table Caption",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": true,
    "family": "paragraph",
    "group": "code",
    "id": "code",
    "plain": false,
    "style": "Source Code",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "break",
    "plain": false,
    "style": "Section Break",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": false,
    "family": "paragraph",
    "group": "none",
    "id": "draft",
    "plain": false,
    "style": "",
    "unprinted": true,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "foreign",
    "plain": false,
    "style": "Foreign",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "title",
    "plain": false,
    "style": "Title of a Work",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "term",
    "plain": false,
    "style": "Term",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "mention",
    "plain": false,
    "style": "Mention",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "caption-number",
    "plain": false,
    "style": "Caption Number",
    "unprinted": false,
    "words": false
  },
  {
    "among": false,
    "basedOn": null,
    "counted": false,
    "family": "words",
    "group": "words",
    "id": "highlight",
    "plain": false,
    "style": "",
    "unprinted": false,
    "words": false
  }
];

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
  "design": {
    "pages": {
      "text": {
        "boxes": {
          "number": null
        }
      }
    },
    "styles": {
      "heading-1": {
        "after": 10,
        "before": 28
      }
    },
    "uses": {
      "copyright": {
        "page": "text",
        "then": [
          "text"
        ]
      },
      "dedication": {
        "page": "text",
        "then": [
          "text"
        ]
      },
      "epigraph": {
        "page": "text",
        "then": [
          "text"
        ]
      },
      "half-title": {
        "page": "text",
        "then": [
          "text"
        ]
      }
    }
  },
  "elements": [
    {
      "blocks": [
        {
          "content": [
            {
              "kind": "field",
              "says": "page"
            }
          ],
          "indent": 0,
          "kind": "paragraph",
          "name": "text"
        }
      ],
      "id": "page-number",
      "name": "@page-number"
    }
  ],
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
  "name": "Plain document",
  "outputs": [
    {
      "id": "document",
      "targets": [
        "pdf",
        "docx",
        "odt",
        "latex",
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
  },
  "style": "harvard-cite-them-right"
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 297.0,
      "lineSpacing": 1.2,
      "paper": "a4",
      "size": 10.5,
      "style": "harvard-cite-them-right",
      "width": 210.0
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 297.0,
      "lineSpacing": 1.1,
      "paper": "a4",
      "size": 9.5,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 297.0,
      "lineSpacing": 1.3,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 297.0,
      "lineSpacing": 1.2,
      "paper": "a4",
      "size": 11.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
        "part": "list-of-figures"
      },
      {
        "part": "list-of-tables"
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 234.0,
      "lineSpacing": 1.1,
      "paper": "custom",
      "size": 10.5,
      "style": "chicago-notes-bibliography",
      "width": 156.0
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
    "checked": "2026-12-15",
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
        "part": "list-of-figures"
      },
      {
        "kind": "foreword"
      },
      {
        "kind": "preface"
      },
      {
        "part": "body"
      },
      {
        "kind": "afterword"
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
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "book",
    "id": "non-fiction",
    "name": "Non-fiction",
    "pages": {
      "font": "Libertinus Serif",
      "height": 234.0,
      "lineSpacing": 1.2,
      "paper": "custom",
      "size": 11.0,
      "style": "chicago-notes-bibliography",
      "width": 156.0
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
    "checked": "2026-12-17",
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
        "part": "body"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "book",
    "id": "picture-book",
    "name": "Picture book",
    "pages": {
      "font": "Andika",
      "height": 216.0,
      "lineSpacing": 1.3,
      "paper": "custom",
      "size": 20.0,
      "style": "chicago-notes-bibliography",
      "width": 216.0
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
    "checked": "2026-12-13",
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
        "part": "bibliography"
      },
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "book",
    "id": "textbook",
    "name": "Textbook",
    "pages": {
      "font": "Libertinus Serif",
      "height": 240.0,
      "lineSpacing": 1.1,
      "paper": "custom",
      "size": 10.0,
      "style": "chicago-author-date",
      "width": 180.0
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 297.0,
      "lineSpacing": 1.3,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "basedOn": "novel",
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 195.0,
      "lineSpacing": 1.2,
      "paper": "custom",
      "size": 10.5,
      "style": "chicago-notes-bibliography",
      "width": 125.0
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 195.0,
      "lineSpacing": 1.2,
      "paper": "custom",
      "size": 10.5,
      "style": "chicago-notes-bibliography",
      "width": 125.0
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
    "basedOn": "manuscript",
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "basedOn": "manuscript",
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "checked": "2026-12-17",
    "confidence": "medium",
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 198.0,
      "lineSpacing": 1.1,
      "paper": "custom",
      "size": 10.5,
      "style": "chicago-notes-bibliography",
      "width": 129.0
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
    "checked": "2026-12-17",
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
    "group": "stage",
    "id": "screenplay",
    "name": "Screenplay",
    "pages": {
      "font": "Courier Prime",
      "height": 279.5,
      "lineSpacing": 0.9,
      "paper": "letter",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 216.0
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
    "checked": "2026-12-17",
    "confidence": "medium",
    "contents": [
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
    "group": "poetry",
    "id": "poems",
    "name": "Poems",
    "pages": {
      "font": "Libertinus Serif",
      "height": 216.0,
      "lineSpacing": 1.2,
      "paper": "custom",
      "size": 11.0,
      "style": "chicago-notes-bibliography",
      "width": 138.0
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 297.0,
      "lineSpacing": 1.2,
      "paper": "a4",
      "size": 10.5,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "checked": "2026-12-17",
    "confidence": "medium",
    "contents": [
      {
        "kind": "about-the-author"
      }
    ],
    "description": "",
    "group": "other",
    "id": "book-cover",
    "name": "Book cover",
    "pages": {
      "font": "Libertinus Serif",
      "height": 195.0,
      "lineSpacing": 1.2,
      "paper": "custom",
      "size": 11.0,
      "style": "chicago-notes-bibliography",
      "width": 262.0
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
    "checked": "2026-12-17",
    "confidence": "medium",
    "contents": [
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "other",
    "id": "leaflet",
    "name": "Leaflet",
    "pages": {
      "font": "Libertinus Serif",
      "height": 210.0,
      "lineSpacing": 1.2,
      "paper": "custom",
      "size": 10.0,
      "style": "chicago-notes-bibliography",
      "width": 297.0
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
    "checked": "2026-12-17",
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 297.0,
      "lineSpacing": 1.2,
      "paper": "a4",
      "size": 11.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "checked": "2026-12-17",
    "confidence": "medium",
    "contents": [
      {
        "part": "contents"
      },
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "other",
    "id": "magazine",
    "name": "Magazine",
    "pages": {
      "font": "Libertinus Serif",
      "height": 280.0,
      "lineSpacing": 1.1,
      "paper": "custom",
      "size": 9.5,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Libertinus Serif",
      "height": 297.0,
      "lineSpacing": 1.2,
      "paper": "a4",
      "size": 10.5,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "checked": "2026-12-17",
    "confidence": "medium",
    "contents": [
      {
        "part": "body"
      }
    ],
    "description": "",
    "group": "other",
    "id": "poster",
    "name": "Poster",
    "pages": {
      "font": "Inter",
      "height": 420.0,
      "lineSpacing": 1.1,
      "paper": "custom",
      "size": 24.0,
      "style": "chicago-notes-bibliography",
      "width": 297.0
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
    "checked": "2026-12-17",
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
    "pages": {
      "font": "Inter",
      "height": 190.5,
      "lineSpacing": 1.1,
      "paper": "custom",
      "size": 28.0,
      "style": "chicago-notes-bibliography",
      "width": 338.5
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-author-date",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": null,
      "note": "Research articles at most 8,000 words at first submission, including figures, tables, references and notes, and excluding transcriptions and the abstract; up to 10,500 after acceptance. Abstract of 200 words.",
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-author-date",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-author-date-17th-edition",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "american-sociological-association",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": 5,
      "note": "At most 15,000 words including text, references and footnotes, excluding tables and figures. Abstract of 150 to 200 words; four or five key words.",
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 300,
      "anonymous": false,
      "keywords": 8,
      "note": "No word limit as such; successful articles are generally of 8,000-10,000 words, including notes, abstract and keywords. Abstract of 200-300 words; 6 to 8 keywords.",
      "quoteWords": 71,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "society-of-biblical-literature-fullnote-bibliography",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": null,
      "note": "At most 10,000 words including footnotes, roughly 38-40 pages. Abstract of no more than 200 words.",
      "quoteLines": 5,
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "language",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 100,
      "anonymous": false,
      "keywords": 7,
      "note": "Abstract of about 100 words (the Cambridge page: at most 200); 5-7 keywords. Research articles ideally at most 12,000 words and never more than 18,000, including notes, charts, tables and appendices but excluding references.",
      "quoteWords": 40,
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "language",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": 7,
      "note": "Research articles ideally at most 12,000 words and never more than 18,000, including notes, charts, tables and appendices but excluding references; research reports under 9,000. Abstract of at most 200 words; 5-7 keywords.",
      "quoteWords": 40,
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": null,
      "note": "No formal limit on length (until recently 8,000 words); Discussions about 4,000 words. Abstract of 50-200 words.",
      "quoteWords": 30,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "nature",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "past-and-present",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": true,
      "keywords": null,
      "note": "The target is 8,000-10,000 words excluding notes; articles should not exceed 12,000 words including footnotes. Abstract of 200-250 words. Up to twelve illustrations.",
      "quoteWords": 50,
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "plos",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "apa",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": false,
      "keywords": 5,
      "note": "No upper bound on length, but authors of texts longer than 15,000 words are asked to justify it. Abstract of at most 250 words, on a separate page; up to five keywords.",
      "quoteWords": 40,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "science",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography-17th-edition",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 100,
      "anonymous": true,
      "keywords": null,
      "note": "At most 16,000 words including endnotes. Abstract of 100 words. The title, subtitle included, has at most 85 characters. At most 20 figures.",
      "quoteWords": 50,
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": true,
      "keywords": 8,
      "note": "At most 12,000 words, footnotes and abstract included: 'a maximum, not a target'. Abstract of up to 250 words; six to eight keywords.",
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "the-journal-of-hellenic-studies",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 200,
      "anonymous": true,
      "keywords": 5,
      "note": "Normally at most 9,000 words including footnotes. Abstract of at most 200 words; up to 5 keywords.",
      "quoteLines": 5,
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "bloomsbury-academic",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "quoteWords": 61,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "apa",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": false,
      "keywords": 6,
      "note": "Chapters of anthologies 5000-7000 words; monographs up to 300 pages. Abstract of 150-250 words; 4-6 keywords.",
      "quoteWords": 41,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-shortened-notes-bibliography",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": true,
      "keywords": 7,
      "note": "50-100 standard pages (17,500-35,000 words), notes, bibliography and illustrations included. English abstract of 150-250 words; 5-7 English keywords.",
      "quoteLines": 4,
      "withNotes": true,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "apa",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "The word limit and the count of artwork are set in the contract.",
      "quoteWords": 51,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "apa",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "quoteLines": 3,
      "quoteWords": 40,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "Length and the number of illustrations are as the contract stipulates.",
      "quoteWords": 100,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "apa",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": 250,
      "anonymous": false,
      "keywords": 5,
      "note": "Abstract at most 250 words unless the journal says otherwise; three to five keywords. The source sets no limit on length and recommends counting words rather than pages.",
      "quoteWords": 40,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "apa",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "Student papers normally have no abstract. Where one is requested: at most 250 words, and three to five keywords.",
      "quoteWords": 40,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "chicago-notes-bibliography-17th-edition",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "quoteLines": 5,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "mhra-notes",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "quoteWords": 41,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "modern-language-association",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "quoteLines": 5,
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
    "pages": {
      "font": "Liberation Serif",
      "height": 297.0,
      "lineSpacing": 2.0,
      "paper": "a4",
      "size": 12.0,
      "style": "society-of-biblical-literature-fullnote-bibliography",
      "width": 210.0
    },
    "requirements": {
      "abstractWords": null,
      "anonymous": false,
      "keywords": null,
      "note": "",
      "quoteLines": 5,
      "words": null
    }
  }
];

export const designForType: templates.DesignForType = {
  "design": {
    "boundRight": false,
    "captions": {
      "equation": {
        "kind": "",
        "text": ""
      },
      "figure": {
        "kind": "",
        "text": ""
      },
      "table": {
        "kind": "",
        "text": ""
      }
    },
    "colours": {},
    "contents": {
      "authors": "nowhere",
      "between": ", ",
      "label": "",
      "lists": "names",
      "of": "",
      "order": "document"
    },
    "firstLeft": false,
    "fonts": {},
    "levels": [],
    "notes": {
      "after": 5.0,
      "again": 0,
      "at": "foot",
      "before": 7.0,
      "calledBy": null,
      "ends": 0,
      "line": 56.0,
      "lineColour": "@text",
      "lineWidth": 0.4,
      "most": 0.75,
      "title": "@notes",
      "together": false
    },
    "numbering": {},
    "others": [],
    "pages": {},
    "parts": {},
    "single": false,
    "spine": {
      "pages": 0,
      "paper": 80.0,
      "thickness": null,
      "width": null
    },
    "styles": {},
    "uses": {}
  },
  "kept": {
    "pages/page-a": {
      "own": true
    },
    "uses/#e1": {
      "begins": null,
      "page": "page-a",
      "then": []
    }
  }
};

export const partKinds: templates.PartKindEntry[] = [
  {
    "group": "cover",
    "id": "cover",
    "place": "cover",
    "style": "Cover"
  },
  {
    "group": "front",
    "id": "abstract",
    "place": "front",
    "style": "Abstract"
  },
  {
    "group": "front",
    "id": "dedication",
    "place": "front",
    "style": "Dedication"
  },
  {
    "group": "front",
    "id": "epigraph",
    "place": "front",
    "style": "Epigraph Page"
  },
  {
    "group": "front",
    "id": "copyright",
    "place": "front",
    "style": "Copyright"
  },
  {
    "group": "front",
    "id": "foreword",
    "place": "front",
    "style": "Foreword"
  },
  {
    "group": "front",
    "id": "preface",
    "place": "front",
    "style": "Preface"
  },
  {
    "group": "front",
    "id": "cast",
    "place": "front",
    "style": "Cast"
  },
  {
    "group": "front",
    "id": "setting",
    "place": "front",
    "style": "Setting"
  },
  {
    "group": "front",
    "id": "standfirst",
    "place": "front",
    "style": "Standfirst"
  },
  {
    "group": "back",
    "id": "acknowledgements",
    "place": "back",
    "style": "Acknowledgements"
  },
  {
    "group": "back",
    "id": "appendix",
    "place": "back",
    "style": "Appendix"
  },
  {
    "group": "back",
    "id": "afterword",
    "place": "back",
    "style": "Afterword"
  },
  {
    "group": "back",
    "id": "glossary",
    "place": "back",
    "style": "Glossary"
  },
  {
    "group": "back",
    "id": "about-the-author",
    "place": "back",
    "style": "About the Author"
  },
  {
    "group": "back",
    "id": "signature",
    "place": "back",
    "style": "Signature"
  },
  {
    "group": "front",
    "id": "title-page",
    "place": "here",
    "style": "Title Page Text"
  },
  {
    "group": "front",
    "id": "half-title",
    "place": "here",
    "style": "Half Title Text"
  },
  {
    "group": "front",
    "id": "keywords",
    "place": "here",
    "style": "Keywords Text"
  },
  {
    "group": "front",
    "id": "contents",
    "place": "here",
    "style": "Contents Text"
  },
  {
    "group": "front",
    "id": "list-of-figures",
    "place": "here",
    "style": "List of Figures Text"
  },
  {
    "group": "front",
    "id": "list-of-tables",
    "place": "here",
    "style": "List of Tables Text"
  },
  {
    "group": "back",
    "id": "bibliography",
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
          "extension": "png",
          "file": "4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5",
          "id": "",
          "kind": "figure",
          "name": "plate.png",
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
      "fonts": [
        "0000000000000000000000000000000000000000000000000000000000000000"
      ],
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
      "profiles": [
        "1111111111111111111111111111111111111111111111111111111111111111"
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

export const projectFileHead: projects.ProjectFileHead = {
  "manifest": {
    "app": "0.0.0",
    "description": "Of Achilles.",
    "format": 1,
    "name": "Wrath",
    "written": "2026-01-01T00:00:00Z"
  }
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
      ],
      "same": false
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
    "arXiv could not be reached."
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
    "width": null
  },
  "leftOut": 1,
  "pages": 3,
  "read": 2,
  "withWords": true
};

export const fileReplaced: files.FileReplaced = {
  "from": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "to": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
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
  "maxDocumentBytes": 67108864,
  "maxFileBytes": 52428800,
  "maxHomeBytes": null,
  "maxHomeFileBytes": 536870912,
  "maxRoomBytes": 1073741824,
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

export const paper: printing.Paper = {
  "height": 841.89,
  "width": 595.28
};

export const pagesMade: pages.PagesMade = {
  "asleep": [
    "a1"
  ],
  "boundRight": true,
  "boxed": {
    "e3": [
      4,
      5
    ]
  },
  "called": {
    "e2": "Scene"
  },
  "firstLeft": true,
  "fonts": [
    {
      "family": "Literata",
      "whose": "glaukopis"
    },
    {
      "family": "Brill",
      "files": [
        "/fonts/Brill.ttf"
      ],
      "largest": 61440000,
      "restricted": true,
      "whose": "computer"
    }
  ],
  "numbering": [
    {
      "by": {
        "by": "design",
        "key": "all"
      },
      "page": 1,
      "said": {
        "counted": true,
        "from": 1,
        "shown": false,
        "written": "i"
      },
      "shows": "i, ii, iii"
    },
    {
      "by": {
        "by": "adjusted",
        "id": "a1"
      },
      "element": "e1",
      "holds": "in",
      "page": 3,
      "said": {},
      "shows": "A-1, A-2, A-3"
    }
  ],
  "pages": [
    {
      "adjusted": [
        "a1"
      ],
      "begins": {
        "at": 12,
        "element": "e1",
        "steps": [
          "name",
          {
            "block": 2
          },
          {
            "cell": [
              0,
              1
            ]
          },
          {
            "side": 1
          },
          {
            "of": 0
          },
          {
            "note": 7
          },
          {
            "made": 3
          }
        ]
      },
      "folds": [
        147.4,
        294.7
      ],
      "given": [
        {
          "at": {
            "at": 0,
            "element": "e1",
            "steps": [
              "name",
              {
                "block": 2
              },
              {
                "cell": [
                  0,
                  1
                ]
              },
              {
                "side": 1
              },
              {
                "of": 0
              },
              {
                "note": 7
              },
              {
                "made": 3
              }
            ]
          },
          "lines": -1,
          "why": "kept"
        },
        {
          "at": {
            "at": 0,
            "element": "e1",
            "steps": [
              "name",
              {
                "block": 2
              },
              {
                "cell": [
                  0,
                  1
                ]
              },
              {
                "side": 1
              },
              {
                "of": 0
              },
              {
                "note": 7
              },
              {
                "made": 3
              }
            ]
          },
          "lines": 1,
          "why": "end"
        },
        {
          "at": {
            "at": 0,
            "element": "e1",
            "steps": [
              "name",
              {
                "block": 2
              },
              {
                "cell": [
                  0,
                  1
                ]
              },
              {
                "side": 1
              },
              {
                "of": 0
              },
              {
                "note": 7
              },
              {
                "made": 3
              }
            ]
          },
          "lines": 1,
          "why": "even"
        }
      ],
      "height": 663.5,
      "label": "xii",
      "laid": {
        "added": true,
        "based": "design-d1",
        "canFollow": true,
        "design": "page-a1",
        "follows": "e1",
        "noneLike": true,
        "once": true,
        "own": true,
        "repeats": "two",
        "runs": true,
        "stays": true
      },
      "moved": true,
      "numbers": {
        "by": {
          "by": "adjusted",
          "id": "a1"
        },
        "counted": true,
        "is": "chapter",
        "number": 12,
        "shown": true,
        "within": "e1",
        "written": "i"
      },
      "past": 8.5,
      "stamp": 9007199254740991,
      "width": 442.0
    },
    {
      "adjusted": [
        "a1"
      ],
      "begins": {
        "at": 12,
        "element": "e1",
        "steps": [
          "name",
          {
            "block": 2
          },
          {
            "cell": [
              0,
              1
            ]
          },
          {
            "side": 1
          },
          {
            "of": 0
          },
          {
            "note": 7
          },
          {
            "made": 3
          }
        ]
      },
      "folds": [
        147.4,
        294.7
      ],
      "given": [
        {
          "at": {
            "at": 0,
            "element": "e1",
            "steps": [
              "name",
              {
                "block": 2
              },
              {
                "cell": [
                  0,
                  1
                ]
              },
              {
                "side": 1
              },
              {
                "of": 0
              },
              {
                "note": 7
              },
              {
                "made": 3
              }
            ]
          },
          "lines": -1,
          "why": "kept"
        },
        {
          "at": {
            "at": 0,
            "element": "e1",
            "steps": [
              "name",
              {
                "block": 2
              },
              {
                "cell": [
                  0,
                  1
                ]
              },
              {
                "side": 1
              },
              {
                "of": 0
              },
              {
                "note": 7
              },
              {
                "made": 3
              }
            ]
          },
          "lines": 1,
          "why": "end"
        },
        {
          "at": {
            "at": 0,
            "element": "e1",
            "steps": [
              "name",
              {
                "block": 2
              },
              {
                "cell": [
                  0,
                  1
                ]
              },
              {
                "side": 1
              },
              {
                "of": 0
              },
              {
                "note": 7
              },
              {
                "made": 3
              }
            ]
          },
          "lines": 1,
          "why": "even"
        }
      ],
      "height": 663.5,
      "label": "xii",
      "laid": {
        "added": true,
        "based": "design-d1",
        "called": "Two texts and a song",
        "canFollow": true,
        "design": "page-a1",
        "every": "chapter",
        "follows": "e1",
        "noneLike": true,
        "once": true,
        "own": true,
        "repeats": "two",
        "runs": true,
        "stays": true
      },
      "moved": true,
      "numbers": {
        "by": {
          "by": "adjusted",
          "id": "a1"
        },
        "counted": true,
        "is": "chapter",
        "number": 12,
        "shown": true,
        "within": "e1",
        "written": "i"
      },
      "on": "e1",
      "past": 8.5,
      "stamp": 9007199254740991,
      "width": 442.0
    }
  ],
  "single": false,
  "trouble": [
    {
      "kind": "picture",
      "name": "plate.png",
      "page": 1,
      "place": {
        "element": "e1",
        "steps": [
          "name",
          {
            "block": 2
          },
          {
            "cell": [
              0,
              1
            ]
          },
          {
            "side": 1
          },
          {
            "of": 0
          },
          {
            "note": 7
          },
          {
            "made": 3
          }
        ]
      }
    },
    {
      "kind": "picture",
      "name": "The owl",
      "page": 1
    },
    {
      "box": "aside",
      "kind": "over",
      "lines": 0,
      "others": 0,
      "page": 1,
      "wide": false
    },
    {
      "box": "b7",
      "contains": "e3",
      "kind": "over",
      "lines": 78,
      "others": 1,
      "page": 2,
      "wide": true
    },
    {
      "kind": "broken",
      "page": 2,
      "place": {
        "element": "e1",
        "steps": [
          "name",
          {
            "block": 2
          },
          {
            "cell": [
              0,
              1
            ]
          },
          {
            "side": 1
          },
          {
            "of": 0
          },
          {
            "note": 7
          },
          {
            "made": 3
          }
        ]
      },
      "room": 24.0,
      "rule": "heading"
    },
    {
      "kind": "past",
      "page": 3,
      "place": {
        "element": "e1",
        "steps": [
          "name",
          {
            "block": 2
          },
          {
            "cell": [
              0,
              1
            ]
          },
          {
            "side": 1
          },
          {
            "of": 0
          },
          {
            "note": 7
          },
          {
            "made": 3
          }
        ]
      },
      "thing": "table",
      "turned": true
    },
    {
      "by": 3,
      "kind": "covered",
      "page": 2,
      "place": {
        "element": "e1",
        "steps": [
          "name",
          {
            "block": 2
          },
          {
            "cell": [
              0,
              1
            ]
          },
          {
            "side": 1
          },
          {
            "of": 0
          },
          {
            "note": 7
          },
          {
            "made": 3
          }
        ]
      }
    },
    {
      "family": "Brill",
      "instead": "Libertinus Serif",
      "kind": "font"
    },
    {
      "family": "Courier Prime",
      "kind": "letters",
      "letters": "λש",
      "set_in": [
        "Noto Sans"
      ]
    },
    {
      "id": "gone",
      "kind": "work"
    },
    {
      "kind": "said",
      "words": "A remark."
    }
  ],
  "untied": [
    {
      "halves": [
        "a1",
        "a2"
      ],
      "pages": [
        4,
        5
      ],
      "why": "box"
    }
  ]
};

export const pagesDrawn: pages.PageDrawn[] = [
  {
    "number": 1,
    "stamp": 7,
    "svg": "<svg/>"
  }
];

export const pagesBoxes: pages.BoxOn[] = [
  {
    "height": 200.5,
    "name": "b7",
    "page": 4,
    "width": 140.0,
    "x": 72.0,
    "y": 72.0
  },
  {
    "drawn": true,
    "empty": true,
    "height": 200.5,
    "name": "b7",
    "page": 4,
    "width": 140.0,
    "x": 72.0,
    "y": 72.0
  }
];

export const pagesLaid: pages.Laid = {
  "alone": [
    2
  ],
  "follows": {
    "design": "page-b2",
    "from": {
      "at": 12,
      "element": "e1",
      "steps": [
        "name",
        {
          "block": 2
        },
        {
          "cell": [
            0,
            1
          ]
        },
        {
          "side": 1
        },
        {
          "of": 0
        },
        {
          "note": 7
        },
        {
          "made": 3
        }
      ]
    },
    "order": 1.5
  },
  "gone": [
    4
  ],
  "letGo": [
    "page-a1"
  ],
  "page": 3,
  "say": {
    "pages/page-b2": {
      "based": "text",
      "boxes": {
        "text": null
      },
      "own": true
    },
    "uses/all/then": [
      "page-b2",
      "text"
    ]
  }
};

export const pagesLayings: pages.Laying[] = [
  {
    "do": "after",
    "id": "b2"
  },
  {
    "do": "before",
    "id": "b3"
  },
  {
    "do": "copy",
    "id": "b4"
  },
  {
    "do": "away"
  },
  {
    "count": 2,
    "do": "move",
    "to": 5
  },
  {
    "do": "afterRun",
    "id": "b6"
  },
  {
    "do": "follow",
    "id": "b8"
  },
  {
    "do": "again",
    "id": "b9"
  },
  {
    "do": "stay"
  },
  {
    "do": "repeat",
    "id": "b0",
    "name": "text",
    "repeats": "two"
  },
  {
    "do": "pagesOf",
    "element": "Hx3",
    "id": "b7",
    "names": [
      "Letters, first page",
      "Letters"
    ]
  },
  {
    "do": "design",
    "every": true,
    "id": "b5",
    "name": "opening"
  },
  {
    "do": "make",
    "id": "d1",
    "name": "Two texts and a song"
  }
];

export const pagesDesigns: pages.DesignShown[] = [
  {
    "boxes": [
      {
        "carries": "text",
        "columns": [
          [
            72.0,
            140.0
          ],
          [
            232.0,
            140.0
          ]
        ],
        "height": 600.0,
        "name": "text",
        "width": 300.0,
        "x": 72.0,
        "y": 72.0
      }
    ],
    "height": 842.0,
    "name": "text",
    "width": 595.0
  },
  {
    "boxes": [
      {
        "border": true,
        "carries": "nothing",
        "columns": [
          [
            80.0,
            100.0
          ]
        ],
        "empty": true,
        "ground": "#b8ccd2",
        "height": 600.0,
        "name": "b1",
        "width": 300.0,
        "x": 72.0,
        "y": 72.0
      }
    ],
    "called": "Two texts and a song",
    "ground": "#ffffff",
    "height": 842.0,
    "name": "design-a1",
    "width": 595.0
  }
];

export const pagesInStep: pages.InStepFound = {
  "byHand": 3,
  "numbers": 125,
  "paragraphs": [
    73,
    39
  ]
};

export const pagesLacks: pages.Lack[] = [
  {
    "at": [
      72.0,
      90.0,
      200.0,
      140.0
    ],
    "page": 3,
    "what": {
      "dots": 143.5,
      "file": "9f2c4e8a01b3d5f7e9a1c3b5d7f9e1a3c5b7d9f1e3a5c7b9d1f3e5a7c9b1d3f5",
      "kind": "notSharp",
      "name": "sea.jpg"
    }
  },
  {
    "at": [
      0.0,
      0.0,
      420.0,
      300.0
    ],
    "page": 4,
    "what": {
      "dots": 96.0,
      "file": null,
      "kind": "notSharp",
      "name": null
    }
  },
  {
    "at": [
      0.0,
      0.0,
      420.0,
      300.0
    ],
    "page": 4,
    "what": {
      "kind": "atTheEdge",
      "past": false,
      "sides": [
        "top",
        "outer"
      ]
    }
  },
  {
    "at": [
      -9.0,
      500.0,
      200.0,
      304.0
    ],
    "page": 5,
    "what": {
      "kind": "atTheEdge",
      "past": true,
      "sides": [
        "foot"
      ]
    }
  },
  {
    "at": [
      12.0,
      700.0,
      180.0,
      24.0
    ],
    "page": 6,
    "what": {
      "kind": "words",
      "sides": [
        "foot",
        "outer"
      ]
    }
  }
];

export const bookletTold: pages.BookletTold = {
  "empty": 2,
  "height": 595.28,
  "moved": 0.57,
  "sheets": 3,
  "smaller": 0.7,
  "width": 841.89
};

export const pageMaps: pages.PageMap[] = [
  {
    "beginsIn": [
      "e1",
      "e2"
    ],
    "boxes": [
      {
        "adds": true,
        "carries": "text",
        "columns": [
          [
            72.0,
            140.0
          ],
          [
            232.0,
            140.0
          ]
        ],
        "height": 500.0,
        "name": "text",
        "panel": {
          "inner": 48.0,
          "outer": 24.0,
          "width": 400.0,
          "x": 0.0
        },
        "path": "pages/text/boxes/text",
        "things": [
          {
            "height": 12.0,
            "kind": "text",
            "lines": [
              {
                "base": 90.0,
                "height": 12.0,
                "over": 3.0,
                "room": 300.0,
                "spaces": -0.5,
                "width": 35.0,
                "words": [
                  [
                    72.0,
                    20.5,
                    0,
                    4
                  ],
                  [
                    95.0,
                    12.0,
                    5,
                    6
                  ]
                ],
                "x": 72.0,
                "y": 80.5
              }
            ],
            "numbers": [
              {
                "at": 5,
                "begins": true,
                "height": 12.0,
                "joined": true,
                "key": "/lines",
                "label": "5",
                "line": 0,
                "numbering": "lines",
                "position": "outer",
                "printed": "5",
                "set": true,
                "usually": {
                  "begins": false,
                  "counted": true,
                  "shown": false
                },
                "width": 6.5,
                "x": 52.0,
                "y": 80.5
              },
              {
                "at": 5,
                "height": 12.0,
                "key": "/lines",
                "label": null,
                "line": 0,
                "numbering": "lines",
                "position": "above",
                "printed": null,
                "usually": {
                  "begins": false,
                  "counted": true,
                  "shown": false
                },
                "width": 6.5,
                "x": 52.0,
                "y": 80.5
              }
            ],
            "place": {
              "element": "e1",
              "steps": [
                "name",
                {
                  "block": 2
                },
                {
                  "cell": [
                    0,
                    1
                  ]
                },
                {
                  "side": 1
                },
                {
                  "of": 0
                },
                {
                  "note": 7
                },
                {
                  "made": 3
                }
              ]
            },
            "style": "text",
            "width": 300.0,
            "x": 72.0,
            "y": 80.5
          },
          {
            "height": 12.0,
            "kind": "note",
            "lines": [
              {
                "base": 90.0,
                "height": 12.0,
                "over": 3.0,
                "room": 300.0,
                "spaces": -0.5,
                "width": 35.0,
                "words": [
                  [
                    72.0,
                    20.5,
                    0,
                    4
                  ],
                  [
                    95.0,
                    12.0,
                    5,
                    6
                  ]
                ],
                "x": 72.0,
                "y": 80.5
              }
            ],
            "place": {
              "element": "e1",
              "steps": [
                "name",
                {
                  "block": 2
                },
                {
                  "cell": [
                    0,
                    1
                  ]
                },
                {
                  "side": 1
                },
                {
                  "of": 0
                },
                {
                  "note": 7
                },
                {
                  "made": 3
                }
              ]
            },
            "scale": 0.75,
            "signs": [
              {
                "from": 0,
                "on": [
                  [
                    0,
                    0,
                    1
                  ]
                ],
                "style": "note-sign",
                "to": 0
              }
            ],
            "style": "text",
            "width": 300.0,
            "x": 72.0,
            "y": 80.5
          },
          {
            "height": 12.0,
            "kind": "picture",
            "place": {
              "element": "e1",
              "steps": [
                "name",
                {
                  "block": 2
                },
                {
                  "cell": [
                    0,
                    1
                  ]
                },
                {
                  "side": 1
                },
                {
                  "of": 0
                },
                {
                  "note": 7
                },
                {
                  "made": 3
                }
              ]
            },
            "style": "text",
            "turn": 10.0,
            "width": 300.0,
            "x": 72.0,
            "y": 80.5
          },
          {
            "height": 12.0,
            "kind": "formula",
            "place": {
              "element": "e1",
              "steps": [
                "name",
                {
                  "block": 2
                },
                {
                  "cell": [
                    0,
                    1
                  ]
                },
                {
                  "side": 1
                },
                {
                  "of": 0
                },
                {
                  "note": 7
                },
                {
                  "made": 3
                }
              ]
            },
            "style": "text",
            "width": 300.0,
            "x": 72.0,
            "y": 80.5
          },
          {
            "cells": [
              {
                "at": [
                  0,
                  1
                ],
                "column": 1,
                "height": 12.0,
                "width": 60.0,
                "x": 72.0,
                "y": 80.5
              },
              {
                "at": [
                  0,
                  1
                ],
                "column": 1,
                "columns": 2,
                "height": 12.0,
                "width": 60.0,
                "x": 72.0,
                "y": 80.5
              }
            ],
            "height": 12.0,
            "kind": "table",
            "place": {
              "element": "e1",
              "steps": [
                "name",
                {
                  "block": 2
                },
                {
                  "cell": [
                    0,
                    1
                  ]
                },
                {
                  "side": 1
                },
                {
                  "of": 0
                },
                {
                  "note": 7
                },
                {
                  "made": 3
                }
              ]
            },
            "style": "text",
            "width": 300.0,
            "x": 72.0,
            "y": 80.5
          }
        ],
        "width": 300.0,
        "x": 72.0,
        "y": 72.0
      },
      {
        "carries": "element",
        "height": 500.0,
        "name": "text",
        "path": "pages/text/boxes/text",
        "said": "e3",
        "same": true,
        "things": [],
        "turn": 30.0,
        "width": 300.0,
        "x": 72.0,
        "y": 72.0
      },
      {
        "carries": "figure",
        "height": 500.0,
        "name": "text",
        "path": "pages/text/boxes/text",
        "said": "e3",
        "shape": {
          "runs": [
            {
              "open": true,
              "points": [
                {
                  "out": {
                    "x": 0.5,
                    "y": 0.0
                  },
                  "x": 0.0,
                  "y": 0.0
                },
                {
                  "in": {
                    "x": 1.0,
                    "y": 0.5
                  },
                  "x": 1.0,
                  "y": 1.0
                }
              ]
            }
          ]
        },
        "things": [],
        "width": 300.0,
        "x": 72.0,
        "y": 72.0
      },
      {
        "carries": "name",
        "height": 500.0,
        "name": "text",
        "path": "pages/text/boxes/text",
        "things": [],
        "width": 300.0,
        "x": 72.0,
        "y": 72.0
      },
      {
        "carries": "number",
        "height": 500.0,
        "name": "text",
        "path": "pages/text/boxes/text",
        "things": [],
        "width": 300.0,
        "x": 72.0,
        "y": 72.0
      },
      {
        "byLine": true,
        "carries": "notes",
        "height": 500.0,
        "name": "text",
        "path": "pages/text/boxes/text",
        "things": [],
        "width": 300.0,
        "x": 72.0,
        "y": 72.0
      },
      {
        "border": "#1f2528",
        "carries": "nothing",
        "drawn": true,
        "ground": "#3f7174",
        "height": 500.0,
        "name": "text",
        "order": 1.0,
        "path": "pages/text/boxes/text",
        "shape": "round",
        "things": [],
        "width": 300.0,
        "x": 72.0,
        "y": 72.0
      }
    ],
    "design": "page-a1",
    "empty": [
      {
        "height": 14.0,
        "name": "head",
        "width": 300.0,
        "x": 72.0,
        "y": 30.0
      }
    ],
    "foldMargins": [
      190.0,
      210.0
    ],
    "from": {
      "at": 4,
      "element": "e1",
      "steps": [
        "name",
        {
          "block": 2
        },
        {
          "cell": [
            0,
            1
          ]
        },
        {
          "side": 1
        },
        {
          "of": 0
        },
        {
          "note": 7
        },
        {
          "made": 3
        }
      ]
    },
    "left": false,
    "margins": {
      "foot": 90.5,
      "inner": 48.0,
      "outer": 72.0,
      "top": 72.0
    },
    "number": 1,
    "own": true,
    "paths": {
      "foot": "pages/text/foot",
      "height": "pages/text/height",
      "inner": "pages/text/inner",
      "outer": "pages/text/outer",
      "top": "pages/text/top",
      "width": "pages/text/width"
    },
    "stamp": 7,
    "within": [
      "e1"
    ]
  },
  {
    "boxes": [],
    "empty": [
      {
        "height": 90.0,
        "name": "aside",
        "turn": 90.0,
        "width": 40.0,
        "x": 20.0,
        "y": 72.0
      }
    ],
    "facing": {
      "boxes": [
        {
          "carries": "number",
          "height": 500.0,
          "name": "text",
          "path": "pages/text/boxes/text",
          "things": [],
          "width": 300.0,
          "x": 72.0,
          "y": 72.0
        }
      ],
      "left": -419.53,
      "page": 3
    },
    "left": true,
    "number": 2,
    "stamp": 8
  }
];

export const foundOnPage: pages.Found = {
  "height": 12.0,
  "page": 1,
  "width": 20.5,
  "x": 72.0,
  "y": 80.5
};

export const pagesLetters: pages.LettersLine[] = [
  {
    "base": 91.2,
    "box": "text",
    "height": 14.0,
    "page": 2,
    "space": 2.6,
    "stops": [
      [
        0,
        72.0
      ],
      [
        1,
        78.4
      ],
      [
        2,
        83.1
      ]
    ],
    "width": 320.0,
    "x": 72.0,
    "y": 80.5
  },
  {
    "base": 91.2,
    "box": "text",
    "height": 14.0,
    "page": 2,
    "space": 2.6,
    "stops": [
      [
        0,
        72.0
      ],
      [
        1,
        78.4
      ],
      [
        2,
        83.1
      ]
    ],
    "turns": [
      [
        100.0,
        120.0,
        90.0
      ]
    ],
    "width": 320.0,
    "x": 72.0,
    "y": 80.5
  }
];

export const pagesNearest: pages.Nearest = {
  "at": 1,
  "element": "e1",
  "line": {
    "base": 91.2,
    "box": "text",
    "height": 14.0,
    "page": 2,
    "space": 2.6,
    "stops": [
      [
        0,
        72.0
      ],
      [
        1,
        78.4
      ],
      [
        2,
        83.1
      ]
    ],
    "width": 320.0,
    "x": 72.0,
    "y": 80.5
  },
  "steps": [
    "name",
    {
      "block": 2
    },
    {
      "cell": [
        0,
        1
      ]
    },
    {
      "side": 1
    },
    {
      "of": 0
    },
    {
      "note": 7
    },
    {
      "made": 3
    }
  ]
};

export const textLook: pages.TextLook = {
  "across": false,
  "after": 0.0,
  "align": "justified",
  "before": 0.0,
  "begins": "text",
  "behind": null,
  "between": null,
  "border": null,
  "borderBottom": null,
  "borderDash": [],
  "borderEnd": null,
  "borderSides": "",
  "borderStart": null,
  "borderTop": null,
  "borderWidth": 0.5,
  "borderWidthBottom": null,
  "borderWidthEnd": null,
  "borderWidthStart": null,
  "borderWidthTop": null,
  "breakOver": "",
  "breakStyle": "",
  "breakUnder": "",
  "caps": "none",
  "colour": "#000000",
  "corners": 0.0,
  "divided": "",
  "dropColour": "",
  "dropFont": "",
  "dropGap": 2.0,
  "dropLetters": 1,
  "dropLines": 0,
  "endLines": 3,
  "entry": "{number} {name}\t{page}",
  "figures": "font",
  "fits": false,
  "font": "@text",
  "forms": [],
  "grid": false,
  "ground": null,
  "hang": 1.0,
  "hyphenAfter": 3,
  "hyphenBefore": 2,
  "hyphenCapitals": true,
  "hyphenCost": 1.0,
  "hyphenLast": false,
  "hyphenShortest": 5,
  "hyphenate": true,
  "hyphensInRow": 2,
  "indentAlways": false,
  "indentEnd": 0.0,
  "indentFirst": 0.0,
  "indentHanging": 0.0,
  "indentStart": 0.0,
  "indentStep": 14.0,
  "inset": 0.0,
  "insetBottom": null,
  "insetEnd": null,
  "insetStart": null,
  "insetTop": null,
  "italic": false,
  "kerning": true,
  "language": null,
  "lastLine": "start",
  "leadWords": 0,
  "letterMax": 0.0,
  "letterMin": 0.0,
  "ligatures": true,
  "lineSpacing": 14.0,
  "linesApart": false,
  "moreLines": 0,
  "numbered": false,
  "oldLigatures": false,
  "orphans": 2,
  "partedAt": "line",
  "raise": 0.0,
  "rareLigatures": false,
  "runIn": false,
  "runRoom": 8.0,
  "short": "",
  "shortestLast": 2.0,
  "sign": "",
  "signApart": false,
  "signFirst": false,
  "signOver": false,
  "signRoom": 6.0,
  "size": 10.5,
  "spaceBest": 1.0,
  "spaceMax": 1.45,
  "spaceMin": 0.75,
  "strike": false,
  "tabs": [],
  "tabular": false,
  "together": false,
  "tracking": 0.0,
  "underline": false,
  "weight": 400,
  "widows": 2,
  "width": 1.0,
  "withBefore": false,
  "withNext": false
};

export const lookTold: pages.LookTold = {
  "after": "styles/text-after-quote",
  "boxes": {
    "pages/text/boxes/terms/style": [
      "size"
    ]
  },
  "division": "Chapter",
  "dots": 212.0,
  "idle": [
    "runIn"
  ],
  "leads": {
    "at": {
      "height": 12.0,
      "page": 1,
      "width": 20.5,
      "x": 72.0,
      "y": 80.5
    },
    "spot": {
      "at": 4,
      "element": "e1",
      "steps": [
        "name",
        {
          "block": 2
        },
        {
          "cell": [
            0,
            1
          ]
        },
        {
          "side": 1
        },
        {
          "of": 0
        },
        {
          "note": 7
        },
        {
          "made": 3
        }
      ]
    }
  },
  "look": {
    "across": false,
    "after": 0.0,
    "align": "justified",
    "before": 0.0,
    "begins": "text",
    "behind": null,
    "between": null,
    "border": null,
    "borderBottom": null,
    "borderDash": [],
    "borderEnd": null,
    "borderSides": "",
    "borderStart": null,
    "borderTop": null,
    "borderWidth": 0.5,
    "borderWidthBottom": null,
    "borderWidthEnd": null,
    "borderWidthStart": null,
    "borderWidthTop": null,
    "breakOver": "",
    "breakStyle": "",
    "breakUnder": "",
    "caps": "none",
    "colour": "#000000",
    "corners": 0.0,
    "divided": "",
    "dropColour": "",
    "dropFont": "",
    "dropGap": 2.0,
    "dropLetters": 1,
    "dropLines": 0,
    "endLines": 3,
    "entry": "{number} {name}\t{page}",
    "figures": "font",
    "fits": false,
    "font": "@text",
    "forms": [],
    "grid": false,
    "ground": null,
    "hang": 1.0,
    "hyphenAfter": 3,
    "hyphenBefore": 2,
    "hyphenCapitals": true,
    "hyphenCost": 1.0,
    "hyphenLast": false,
    "hyphenShortest": 5,
    "hyphenate": true,
    "hyphensInRow": 2,
    "indentAlways": false,
    "indentEnd": 0.0,
    "indentFirst": 0.0,
    "indentHanging": 0.0,
    "indentStart": 0.0,
    "indentStep": 14.0,
    "inset": 0.0,
    "insetBottom": null,
    "insetEnd": null,
    "insetStart": null,
    "insetTop": null,
    "italic": false,
    "kerning": true,
    "language": null,
    "lastLine": "start",
    "leadWords": 0,
    "letterMax": 0.0,
    "letterMin": 0.0,
    "ligatures": true,
    "lineSpacing": 14.0,
    "linesApart": false,
    "moreLines": 0,
    "numbered": false,
    "oldLigatures": false,
    "orphans": 2,
    "partedAt": "line",
    "raise": 0.0,
    "rareLigatures": false,
    "runIn": false,
    "runRoom": 8.0,
    "short": "",
    "shortestLast": 2.0,
    "sign": "",
    "signApart": false,
    "signFirst": false,
    "signOver": false,
    "signRoom": 6.0,
    "size": 10.5,
    "spaceBest": 1.0,
    "spaceMax": 1.45,
    "spaceMin": 0.75,
    "strike": false,
    "tabs": [],
    "tabular": false,
    "together": false,
    "tracking": 0.0,
    "underline": false,
    "weight": 400,
    "widows": 2,
    "width": 1.0,
    "withBefore": false,
    "withNext": false
  },
  "named": {
    "colour": "@accent"
  },
  "path": "styles/heading-1",
  "paths": {
    "size": "pages/text/boxes/terms/style/size"
  },
  "printed": "Owls 12",
  "words": "Owls 00"
};

export const lookLeading: pages.LookTold = {
  "after": "styles/text-after-quote",
  "boxes": {
    "pages/text/boxes/terms/style": [
      "size"
    ]
  },
  "division": "Chapter",
  "dots": 212.0,
  "idle": [
    "runIn"
  ],
  "leads": {
    "address": "https://example.org"
  },
  "look": {
    "across": false,
    "after": 0.0,
    "align": "justified",
    "before": 0.0,
    "begins": "text",
    "behind": null,
    "between": null,
    "border": null,
    "borderBottom": null,
    "borderDash": [],
    "borderEnd": null,
    "borderSides": "",
    "borderStart": null,
    "borderTop": null,
    "borderWidth": 0.5,
    "borderWidthBottom": null,
    "borderWidthEnd": null,
    "borderWidthStart": null,
    "borderWidthTop": null,
    "breakOver": "",
    "breakStyle": "",
    "breakUnder": "",
    "caps": "none",
    "colour": "#000000",
    "corners": 0.0,
    "divided": "",
    "dropColour": "",
    "dropFont": "",
    "dropGap": 2.0,
    "dropLetters": 1,
    "dropLines": 0,
    "endLines": 3,
    "entry": "{number} {name}\t{page}",
    "figures": "font",
    "fits": false,
    "font": "@text",
    "forms": [],
    "grid": false,
    "ground": null,
    "hang": 1.0,
    "hyphenAfter": 3,
    "hyphenBefore": 2,
    "hyphenCapitals": true,
    "hyphenCost": 1.0,
    "hyphenLast": false,
    "hyphenShortest": 5,
    "hyphenate": true,
    "hyphensInRow": 2,
    "indentAlways": false,
    "indentEnd": 0.0,
    "indentFirst": 0.0,
    "indentHanging": 0.0,
    "indentStart": 0.0,
    "indentStep": 14.0,
    "inset": 0.0,
    "insetBottom": null,
    "insetEnd": null,
    "insetStart": null,
    "insetTop": null,
    "italic": false,
    "kerning": true,
    "language": null,
    "lastLine": "start",
    "leadWords": 0,
    "letterMax": 0.0,
    "letterMin": 0.0,
    "ligatures": true,
    "lineSpacing": 14.0,
    "linesApart": false,
    "moreLines": 0,
    "numbered": false,
    "oldLigatures": false,
    "orphans": 2,
    "partedAt": "line",
    "raise": 0.0,
    "rareLigatures": false,
    "runIn": false,
    "runRoom": 8.0,
    "short": "",
    "shortestLast": 2.0,
    "sign": "",
    "signApart": false,
    "signFirst": false,
    "signOver": false,
    "signRoom": 6.0,
    "size": 10.5,
    "spaceBest": 1.0,
    "spaceMax": 1.45,
    "spaceMin": 0.75,
    "strike": false,
    "tabs": [],
    "tabular": false,
    "together": false,
    "tracking": 0.0,
    "underline": false,
    "weight": 400,
    "widows": 2,
    "width": 1.0,
    "withBefore": false,
    "withNext": false
  },
  "named": {
    "colour": "@accent"
  },
  "path": "styles/heading-1",
  "paths": {
    "size": "pages/text/boxes/terms/style/size"
  },
  "printed": "Owls 12",
  "words": "Owls 00"
};

export const fontHas: pages.FontHas = {
  "features": [
    "onum",
    "smcp",
    "ss01"
  ],
  "formulas": false,
  "italic": true,
  "names": {
    "ss01": "Crossed W"
  },
  "weights": [
    400,
    600,
    700
  ],
  "widths": [
    0.75,
    1.0
  ]
};

export const fontFile: pages.FontFile = {
  "extension": "ttf",
  "families": [
    "Brill"
  ],
  "from": "/fonts/Brill.ttf",
  "hash": "0000000000000000000000000000000000000000000000000000000000000000",
  "name": "Brill.ttf"
};

export const profileFile: pages.ProfileFile = {
  "extension": "icc",
  "hash": "0000000000000000000000000000000000000000000000000000000000000000",
  "name": "From the printer.icc",
  "said": "Coated FOGRA39 (ISO 12647-2:2004)"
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

export const pagesKnown: pages.SettingsKnown = {
  "box": {
    "options": {
      "around": [
        "none",
        "square",
        "shape"
      ],
      "arrowEnd": [
        "none",
        "arrow",
        "triangle",
        "dot"
      ],
      "arrowStart": [
        "none",
        "arrow",
        "triangle",
        "dot"
      ],
      "by": [
        "page",
        "line"
      ],
      "carries": [
        "nothing",
        "text",
        "notes",
        "name",
        "number",
        "element",
        "figure"
      ],
      "fit": [
        "fill",
        "whole"
      ],
      "from": [
        "margins",
        "page"
      ],
      "onFacing": [
        "mirrored",
        "same",
        "left",
        "right"
      ],
      "shape": [
        "square",
        "round",
        "runs"
      ],
      "stands": [
        "start",
        "middle",
        "end",
        "justified",
        "outer"
      ]
    },
    "usual": {
      "adds": true,
      "anew": true,
      "around": "shape",
      "arrowEnd": "none",
      "arrowStart": "none",
      "asContent": false,
      "away": null,
      "border": null,
      "borderBottom": null,
      "borderDash": [],
      "borderEnd": null,
      "borderSides": "",
      "borderStart": null,
      "borderTop": null,
      "borderWidth": 0.5,
      "borderWidthBottom": null,
      "borderWidthEnd": null,
      "borderWidthStart": null,
      "borderWidthTop": null,
      "by": "page",
      "carries": "nothing",
      "columns": 1,
      "continuedFrom": false,
      "continuedFromSays": [],
      "continuedOn": false,
      "continuedOnSays": [],
      "corners": 0.0,
      "empty": false,
      "even": true,
      "fit": "fill",
      "foot": null,
      "from": "margins",
      "gap": 14.0,
      "gapLine": 0.0,
      "ground": null,
      "heading": false,
      "height": null,
      "inner": null,
      "inset": 0.0,
      "insetBottom": null,
      "insetEnd": null,
      "insetStart": null,
      "insetTop": null,
      "more": {},
      "most": 1.0,
      "onFacing": "mirrored",
      "order": 0.0,
      "outer": null,
      "panel": 0,
      "same": false,
      "shape": "square",
      "shrink": 1.0,
      "stands": "start",
      "style": {},
      "textOrder": null,
      "textStyle": null,
      "top": null,
      "turn": 0.0,
      "width": null,
      "widths": []
    }
  },
  "captions": {
    "options": {},
    "usual": {
      "equation": {
        "kind": "",
        "text": ""
      },
      "figure": {
        "kind": "",
        "text": ""
      },
      "table": {
        "kind": "",
        "text": ""
      }
    }
  },
  "cell": {
    "options": {
      "stands": [
        "start",
        "middle",
        "end",
        "justified",
        "outer"
      ]
    },
    "usual": {
      "columnWidth": null,
      "height": null,
      "point": "",
      "stands": "start"
    }
  },
  "contents": {
    "options": {
      "authors": [
        "nowhere",
        "before",
        "after",
        "under"
      ],
      "lists": [
        "names",
        "words",
        "both"
      ],
      "order": [
        "document",
        "alphabet"
      ]
    },
    "usual": {
      "authors": "nowhere",
      "between": ", ",
      "label": "",
      "lists": "names",
      "of": "",
      "order": "document"
    }
  },
  "notes": {
    "options": {
      "at": [
        "foot",
        "end"
      ]
    },
    "usual": {
      "after": 5.0,
      "again": 0,
      "at": "foot",
      "before": 7.0,
      "calledBy": null,
      "ends": 0,
      "line": 56.0,
      "lineColour": "@text",
      "lineWidth": 0.4,
      "most": 0.75,
      "title": "@notes",
      "together": false
    }
  },
  "numbering": {
    "options": {},
    "usual": {}
  },
  "page": {
    "options": {},
    "usual": {
      "boxes": {},
      "even": false,
      "fold": null,
      "foot": 99.0,
      "grid": null,
      "ground": null,
      "height": 841.89,
      "inner": 113.0,
      "outer": 113.0,
      "panels": [],
      "past": 0.0,
      "top": 85.0,
      "width": 595.28
    }
  },
  "parts": {
    "options": {},
    "usual": {
      "after": "on",
      "again": "",
      "authors": "nowhere",
      "byline": "",
      "called": "",
      "heading": "",
      "like": "",
      "named": true,
      "numbered": "never",
      "room": 0,
      "text": "",
      "together": "before"
    }
  },
  "picture": {
    "options": {
      "around": [
        "none",
        "square",
        "shape"
      ],
      "captionAt": [
        "under",
        "over",
        "beside",
        "on"
      ],
      "shape": [
        "square",
        "round",
        "runs"
      ],
      "tone": [
        "own",
        "grey",
        "ink"
      ]
    },
    "usual": {
      "apart": 12.0,
      "around": "none",
      "away": 12.0,
      "captionAt": "under",
      "captionRoom": 6.0,
      "enlarged": 1.0,
      "height": null,
      "ink": "@text",
      "more": {},
      "opacity": 1.0,
      "putOff": true,
      "shape": "square",
      "showX": 0.5,
      "showY": 0.5,
      "sideways": false,
      "tolerance": 0.1,
      "tone": "own",
      "transparent": null,
      "turn": 0.0,
      "wide": 1.0,
      "width": null
    }
  },
  "spine": {
    "options": {},
    "usual": {
      "pages": 0,
      "paper": 80.0,
      "thickness": null,
      "width": null
    }
  },
  "table": {
    "options": {
      "cellStands": [
        "start",
        "middle",
        "end",
        "justified",
        "outer"
      ]
    },
    "usual": {
      "cellRoom": 3.0,
      "cellSides": 6.0,
      "cellStands": "start",
      "headAgain": true,
      "headGround": null,
      "lineColour": "#000000",
      "lineWidth": 0.5,
      "lines": "top head foot",
      "otherGround": null,
      "outerWidth": 0.5,
      "stretch": false
    }
  },
  "text": {
    "options": {
      "align": [
        "start",
        "middle",
        "end",
        "justified",
        "outer"
      ],
      "begins": [
        "text",
        "column",
        "page",
        "right",
        "left"
      ],
      "caps": [
        "none",
        "small",
        "upper"
      ],
      "figures": [
        "font",
        "lining",
        "oldstyle"
      ],
      "lastLine": [
        "start",
        "middle",
        "end",
        "justified",
        "outer"
      ],
      "partedAt": [
        "line",
        "sentence"
      ]
    },
    "usual": {
      "across": false,
      "after": 0.0,
      "align": "justified",
      "before": 0.0,
      "begins": "text",
      "behind": null,
      "between": null,
      "border": null,
      "borderBottom": null,
      "borderDash": [],
      "borderEnd": null,
      "borderSides": "",
      "borderStart": null,
      "borderTop": null,
      "borderWidth": 0.5,
      "borderWidthBottom": null,
      "borderWidthEnd": null,
      "borderWidthStart": null,
      "borderWidthTop": null,
      "breakOver": "",
      "breakStyle": "",
      "breakUnder": "",
      "caps": "none",
      "colour": "#000000",
      "corners": 0.0,
      "divided": "",
      "dropColour": "",
      "dropFont": "",
      "dropGap": 2.0,
      "dropLetters": 1,
      "dropLines": 0,
      "endLines": 3,
      "entry": "{number} {name}\t{page}",
      "figures": "font",
      "fits": false,
      "font": "@text",
      "forms": [],
      "grid": false,
      "ground": null,
      "hang": 1.0,
      "hyphenAfter": 3,
      "hyphenBefore": 2,
      "hyphenCapitals": true,
      "hyphenCost": 1.0,
      "hyphenLast": false,
      "hyphenShortest": 5,
      "hyphenate": true,
      "hyphensInRow": 2,
      "indentAlways": false,
      "indentEnd": 0.0,
      "indentFirst": 0.0,
      "indentHanging": 0.0,
      "indentStart": 0.0,
      "indentStep": 14.0,
      "inset": 0.0,
      "insetBottom": null,
      "insetEnd": null,
      "insetStart": null,
      "insetTop": null,
      "italic": false,
      "kerning": true,
      "language": null,
      "lastLine": "start",
      "leadWords": 0,
      "letterMax": 0.0,
      "letterMin": 0.0,
      "ligatures": true,
      "lineSpacing": 14.0,
      "linesApart": false,
      "moreLines": 0,
      "numbered": false,
      "oldLigatures": false,
      "orphans": 2,
      "partedAt": "line",
      "raise": 0.0,
      "rareLigatures": false,
      "runIn": false,
      "runRoom": 8.0,
      "short": "",
      "shortestLast": 2.0,
      "sign": "",
      "signApart": false,
      "signFirst": false,
      "signOver": false,
      "signRoom": 6.0,
      "size": 10.5,
      "spaceBest": 1.0,
      "spaceMax": 1.45,
      "spaceMin": 0.75,
      "strike": false,
      "tabs": [],
      "tabular": false,
      "together": false,
      "tracking": 0.0,
      "underline": false,
      "weight": 400,
      "widows": 2,
      "width": 1.0,
      "withBefore": false,
      "withNext": false
    }
  },
  "uses": {
    "options": {
      "begins": [
        "text",
        "column",
        "page",
        "right",
        "left"
      ]
    },
    "usual": {
      "begins": null,
      "page": "",
      "then": []
    }
  }
};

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
