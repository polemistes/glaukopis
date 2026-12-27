# References looked up at the services

What the writer typed or pasted is told apart (`classify`): a DOI, an ISBN, a number of arXiv or
PubMed, or words. `lookup` then asks the services that answer that, and gives what they have as
drafts for the writer to choose from.

- `doi.rs`, `crossref.rs`, `arxiv.rs`, `pubmed.rs`, `sru.rs`: the services, one file each.
- `csl.rs`, `marc.rs`: the two forms most of them answer in, made into drafts.
- `text.rs`: mending what they send: markup, capitals, dashes, the names of languages.
- `samples.rs`: what they answered on 2026-09-27, for the tests.

The shell asks `classify`, `lookup`, `by_page` (a page of the web) and `acknowledgements`. `import/searched.rs` asks the services
for a file, and `found/` reads what Zotero wrote in a document by `csl.rs`.

## What must be kept

- One thing is asked at a time, through `net.rs`, which says who asks. arXiv once in three
  seconds. **Nothing about the writer is sent.**
- What is mended in a way the writer should check is said in the remarks of the hit.
- Who could not be reached is named once, all in one sentence, and what the system said of it is in
  the log alone (`Failures`).
- Nothing in an answer is taken for granted: a field may be missing, or of another shape.
- A new service is tried out first, as those were (`docs/research/bibliographic-apis.md`).

## Tests

`cargo test -p glaukopis-core --lib lookup::`, on the kept answers. Those that ask the
services themselves are run by hand (`-- --ignored --test-threads=1`).
