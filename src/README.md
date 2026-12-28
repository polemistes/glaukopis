# The window

Everything of Glaukopis that is seen: Svelte 5 with runes, TypeScript, ProseMirror for the text, Yjs
for the project. It calls the core through `lib/api/`, and nothing else does.

`main.ts` begins. It asks which window this is (`lib/shell/windows/`) and mounts its page: the
application (`App.svelte`), the window *Quick document* (`lib/notebook/window/`), the phone
(`lib/phone/`), a window that marks a part of the screen (`lib/cut/`), or one that shows the pages
of a document (`lib/pages/window/`). Each is loaded only where it is shown. `App.svelte` has the
pane at the left; beside it the sides of the window (`lib/frame/`), or the start screen; and once each the hosts of menus, dialogs, messages and drags. `app.css`, `placing.css` and `settings.css` are the
styles that are of no single component.

The rest is parts: the folders under `lib/`, and some folders in them. Each has a `README.md`. Each
file says at its head what it does.

## The layers

**A part uses only parts that lie under it**, also where only a type is named. `parts.json` has the
order, from top to bottom, and `parts.test.ts` fails on what goes the other way.

| Layer | Parts |
| --- | --- |
| The windows | `phone`, `cut`, `frame`, `settings`, `help`, `sync/apart` |
| The views | `home`, `print`, `library`, `files/view`, `surfaces`, `mindmaps`, `diagram`, `text`, `document/window`, `timeline`, `project`, `chat`, `documents`, `pages`, `viewer` |
| What the views are made with | `pictures`, `notebook`, `sync`, `surfaces/model`, `ocr`, `found`, `editor` |
| What is open, and what is known of it | `review`, `opened`, `history`, `words`, `spelling`, `languages`, `search` |
| What stands in a text | `tables`, `figures`, `references/shown`, `numberings`, `editor/base` |
| What is done, and what is asked of the sides | `files/tools`, `comments`, `sharing`, `styles`, `projects/changes`, `sides` |
| The stores | `references`, `projects`, `document`, `files` |
| What a project is | `org`, `project/model` |
| What all of these stand on | `state`, `ui`, `shell`, `fonts`, `api`, `util`, `i18n`, `theme` |

- **A door** is a file of a part that others may use. `parts.json` names them, and the test fails on
  another. A new one is written there.
- **Something that lies too high** is moved down to where it belongs: `python3 scripts/move-files.py
  FROM TO` moves a file with its test, and mends all that names it.
- **What has to be asked of something above** is handed in by it, as a function. `sides/looks.ts` is
  how the pages show the look of a kind, `state/changes.svelte.ts` how a window reads again.
- `python3 scripts/count-links.py window` tells in a second how it stands, and with `--write` mends
  the list. `wrong` in the list is for what cannot be cut without changing what the program does,
  with the reason. It is empty.

What the first windows load at their start is told by `lib/pages/door.test.ts` for the pages, which
are the heaviest. An index file that hands on all of a part loads all of it: that is why the parts
have several doors, and only the pages an `index.ts`.

## Words that mean something else in the code

| In the code | In the window |
| --- | --- |
| project | A document in the list at the left |
| document | An element that is printed, with what its type has |
| map, diagram | The view *Diagram* |
| kind of element | *Label* |
| note, notebook, snippet | What is taken in from outside. In the window it is a document in the Inbox |
| figure | An image in a text |

## Tests

They stand beside what they test, `*.test.ts`: `pnpm exec vitest run src/lib/<part>`, and all of
them by `pnpm test`, in a minute. `pnpm check` finds an import that leads nowhere. `test-setup.ts`
loads the Norwegian words, `test-imports.ts` reads what every file takes from the others. The
running program is driven by the scripts in `e2e/`, and each paper names its own. `docs/checking.md`
has the rest.
