//! What the pages of a long book hold in memory, and how long they take to
//! make and to follow a change, measured (step 27f of the typesetting). The
//! book is the trial's, which is not in git: where it is not there, nothing
//! is measured.
//!
//! Run it alone, with nothing beside it in the same process:
//! `cargo test -p glaukopis-core --lib -- pages::memory_tests --exact --nocapture --test-threads 1`.

use std::time::Instant;

use super::book::Book;
use super::drawing;
use super::feet_tests::gibbon;
use super::fonts::fonts;
use super::letters;
use super::lines::Held;
use super::map;
use super::reading_tests::read_in;
use crate::document::Block;
use crate::document::fixtures::text;

/// The bytes that are handed out by the allocator now; nought where it does not say.
fn heap() -> usize {
    #[cfg(all(target_os = "linux", target_env = "gnu"))]
    {
        // SAFETY: mallinfo2 reads the allocator's counts and changes nothing.
        let m = unsafe { libc::mallinfo2() };
        m.uordblks + m.hblkhd
    }
    #[cfg(not(all(target_os = "linux", target_env = "gnu")))]
    0
}

/// The bytes of the process that are in memory.
fn resident() -> usize {
    let statm = std::fs::read_to_string("/proc/self/statm").unwrap_or_default();
    let pages: usize = statm.split_whitespace().nth(1).and_then(|n| n.parse().ok()).unwrap_or(0);
    pages * 4096
}

fn mb(bytes: usize) -> String {
    format!("{:.1} MB", bytes as f64 / 1e6)
}

/// What came to be more from one count to the next: nought where it came to be less, as where other tests run
/// in the same process and let go of theirs.
fn more(now: usize, then: usize) -> String {
    mb(now.saturating_sub(then))
}

/// Gives back to the system what the allocator holds and has nothing in, and says what is then in memory.
fn trimmed() -> usize {
    #[cfg(all(target_os = "linux", target_env = "gnu"))]
    // SAFETY: malloc_trim only gives back memory that holds nothing.
    unsafe {
        libc::malloc_trim(0);
    }
    resident()
}

#[test]
fn what_the_pages_of_a_long_book_hold() {
    let Some((doc, design)) = gibbon() else { return };
    let start = (heap(), resident());
    fonts();
    let with_fonts = heap();
    eprintln!("fonts: {}", more(with_fonts, start.0));

    let begun = Instant::now();
    let read = read_in(&doc, &design, "chicago-author-date");
    let reading = begun.elapsed();
    let after_reading = heap();
    eprintln!("read: {} in {reading:?}", more(after_reading, with_fonts));

    let begun = Instant::now();
    let mut book = Book::new(read, design.clone());
    let making = begun.elapsed();
    let made = heap();
    letters::let_go();
    let let_go = heap();
    eprintln!(
        "{} pages made in {making:?}: {} more, of which Typst remembered {}",
        book.pages.len(),
        more(made, after_reading),
        more(made, let_go)
    );
    let before_trimming = resident();
    let begun = Instant::now();
    let after_trimming = trimmed();
    eprintln!(
        "the whole: heap {}, resident {}, resident when trimmed {} (trimmed in {:?})",
        more(let_go, start.0),
        mb(before_trimming),
        mb(after_trimming),
        begun.elapsed()
    );
    eprintln!(
        "a glyph kept takes {} bytes, a cluster {}",
        std::mem::size_of::<super::letters::KeptGlyph>(),
        std::mem::size_of::<super::letters::Cluster>()
    );

    // What the texts hold, part by part.
    let (mut held, mut texts, mut clusters) = (Held::default(), 0, 0);
    book.flow.texts(&mut |m| {
        held.add(m.held());
        texts += 1;
        clusters += m.shaped.clusters.len();
    });
    eprintln!("{texts} texts with {clusters} clusters hold {}:", mb(held.all()));
    // A glyph took 56 bytes and an 8 more for its lift, and every list had room to grow: 215 bytes a cluster in all.
    assert!(held.all() < clusters * 140, "{} bytes a cluster", held.all() / clusters.max(1));
    for (what, bytes) in [
        ("glyphs", held.glyphs),
        ("clusters", held.clusters),
        ("order", held.order),
        ("sums", held.sums),
        ("ends", held.ends),
        ("lines", held.lines),
        ("text", held.text),
        ("the rest", held.rest),
    ] {
        eprintln!("  {what}: {}", mb(bytes));
    }

    // How long a change is followed, and the pages drawn and mapped, as the window asks for them.
    let mut changed = doc.clone();
    let middle = changed.sections.len() / 2;
    if let Some(Block::Paragraph { content, .. }) = changed.sections[middle].blocks.first_mut() {
        content.insert(0, text("Changed "));
    }
    let begun = Instant::now();
    let read = read_in(&changed, &design, "chicago-author-date");
    let reread = begun.elapsed();
    let begun = Instant::now();
    let followed = book.follow(read).len();
    letters::let_go();
    let following = begun.elapsed();
    let begun = Instant::now();
    trimmed();
    eprintln!(
        "a word put in: read again in {reread:?}, {followed} pages made again in {following:?}, trimmed after in {:?}",
        begun.elapsed()
    );
    let begun = Instant::now();
    let drawn: usize =
        (0..book.pages.len()).map(|n| drawing::svg(&book.flow, &book.pages[n], &book.running[n]).len()).sum();
    eprintln!("every page drawn in {:?} ({})", begun.elapsed(), mb(drawn));
    let begun = Instant::now();
    (0..book.pages.len()).for_each(|n| drop(map::map(&book, n)));
    eprintln!("every page mapped in {:?}", begun.elapsed());
    eprintln!("after following: heap {}, resident when trimmed {}", more(heap(), start.0), mb(trimmed()));

    // What each part holds, by what is given back when it is let go.
    let mut before = heap();
    let mut gone = |what: &str| {
        let now = heap();
        eprintln!("  {what}: {}", mb(before.saturating_sub(now)));
        before = now;
    };
    eprintln!("let go of, one after the other:");
    drop(std::mem::take(&mut book.running));
    gone("what the pages say of themselves");
    drop(std::mem::take(&mut book.pages));
    gone("the pages");
    drop(book);
    gone("the flow, with what it measured and what was read");
    eprintln!("left: heap {}, resident when trimmed {}", more(heap(), start.0), mb(trimmed()));
}
