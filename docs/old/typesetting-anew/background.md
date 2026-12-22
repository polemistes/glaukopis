# Background

What was understood before the plan was made, and how large the old typesetting is.

## What was understood on the way

Why it went wrong, shortly: there is no page to design, only a form of
settings; frames came as one more setting; every look had to work in Word too;
and the document types came first, with the form made to serve them. In
November the assistant answered "inflexible and obscure" by improving the form.

The thought that carries the new design: **the writer never pours in text.**
A box knows which element it belongs to and what of it it carries, and the tree
fills it. Glaukopis has something to build on: an element can be made a *part*
with a name and a colour of the writer's own (*Parts* in the guide). InDesign
cannot do this, since it does not have the text.

**Everything on the page is adjustable, in one way.** Whatever is clicked, from a
margin to the space between two words, can be asked to be bigger or smaller, or
fixed. The owner gives examples and says that they are examples: do not turn
them into a list of settings, which is how Look came about. Any adjustment is
easy to reach, and out of the way when it is not needed.

**Nothing is tailored to one need.** The assistant took a Greek edition with a
translation as its example because the owner works with classics, and was told
that this is a narrow case. Do not name a function for such a use.

## The program as it is, for the plan

About 54,000 of 420,000 lines, tests counted:

| Where | Lines | What it probably becomes |
| --- | --- | --- |
| `src/lib/look/` | 7,600 | Deleted |
| `src/lib/preview/` | 6,600 | The pages drawn, zoomed and linked to the text: much may be kept |
| `crates/core/src/formats/` | 5,000 | Deleted |
| `crates/core/src/templates/` | 6,200 | Types made anew as designs; requirements of publishers kept |
| `crates/core/src/document/` | 9,600 | The tree for every kind of file: partly kept, `typst.rs` among it |
| `crates/core/src/export/` | 19,400 | Frames (`arranged.rs`, `frames.rs`), LaTeX's PDF deleted; Word, Writer, web and e-book made simple; citations kept |

Pandoc does the citations, for PDF too, and that was measured to be right.
Publishers who ask for manuscripts in Word need margins and line spacing
followed exactly.
