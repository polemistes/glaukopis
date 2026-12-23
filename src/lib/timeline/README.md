# The timeline

The view *Timeline*: lanes, and in each what has a time. `TimelineView.svelte` is the view,
`lanes.ts` what stands in it, `LanesDialog.svelte` which elements are lanes, `WhenDialog.svelte`
where one says when an element is, and `chronology.ts` the same as a table, added as an element.

How a time is read and written, and how what is relative is solved, is in `project/model/time.ts`
and `project/model/solve.ts`, since the model, Org and mind maps need it.

## What must be kept

- A time is a span of what it may be: a year is the whole year. What is imprecise is drawn as that,
  not hidden.
- What is relative is solved from what is fixed. A contradiction is told, and nothing is changed for
  it.
- The table is a copy of what is known at the moment. It does not follow.

`timeline.test.ts` tests all of it. Script: `timeline`.
