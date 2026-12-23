# What a document is

A document is an element with a type. The type says its parts, its design and what it requires. This
part has the types and styles there are, and what a document reads of the one it holds.

| File | What it does |
| --- | --- |
| `documents.svelte.ts` | The types and styles of the computer, and what is asked of a document: `holderOf`, `typeAt`, `templateUsed`, `documentRequest` |
| `held-types.svelte.ts` | When a document takes a type, and holds it |
| `designs.ts`, `design-paths.ts` | The design with all that the writer says otherwise, and paths in it |
| `levels.ts`, `stands.ts`, `adding-parts.ts` | Levels and parts, where they stand, and one added |
| `own-types.ts`, `type-file.ts`, `type-carries.ts` | Types of the writer's own, also as a file |
| `carrying-fonts.ts`, `fonts.ts`, `profiles.ts` | The fonts and the profiles of presses that a document carries |
| `idle.ts`, `brings.ts`, `templates.ts`, `papers.ts` | What does nothing under another type, what a type brings, and names |

Its window is `document/window/`.

## What must be kept

- **A document holds its type as it was when it was chosen.** Nothing reaches it afterwards. Ask
  `heldAt` and `typeAt`, never the type as the computer has it.
- What an element does not say comes from the nearest over it that does.
- No rule is made for one type. What one can do, all can.
- A font is let go late rather than early: it may be wanted back.

Tests beside the files. Scripts: `templates`, `type-of-ones-own`, `type-as-a-file`, `what-it-has`,
`levels`, `fonts-carried`, `profiles-carried`, `insert-part`, `parts-in-order`, `parts-wherever`.
