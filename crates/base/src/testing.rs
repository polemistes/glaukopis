//! What the tests share: those of this crate, and of every crate that has the
//! feature `testing` of it for its tests.

use std::sync::Mutex;
use std::sync::atomic::{AtomicUsize, Ordering};

/// Says that a test is passed over, because a program it needs is not
/// installed. Where `GLAUKOPIS_TESTS_NEED_ALL` is set, as the tests on
/// GitHub have it, nothing may be passed over: the test fails, so that a
/// program that is missing does not let the tests pass unseen.
pub fn passed_over(why: &str) {
    if std::env::var_os("GLAUKOPIS_TESTS_NEED_ALL").is_some_and(|v| !v.is_empty() && v != "0") {
        panic!("{why}, and GLAUKOPIS_TESTS_NEED_ALL says every test must be run");
    }
    eprintln!("{why}; the test is passed over");
}

/// Does the same with each of some things that do not need one another, as many at once as there are processors, and
/// gives what came of them in their order. Each is done in a thread that has its name, so that what is said where one
/// fails has the name with it; the others go on, and then the test fails with the names of all that did.
pub fn side_by_side<T: Sync, R: Send>(
    all: &[T],
    name: impl Fn(&T) -> String + Sync,
    done: impl Fn(&T) -> R + Sync,
) -> Vec<R> {
    let (next, came) = (AtomicUsize::new(0), Mutex::new(Vec::new()));
    let hands = std::thread::available_parallelism().map_or(1, usize::from).min(all.len());
    std::thread::scope(|scope| {
        let (next, came, name, done) = (&next, &came, &name, &done);
        for _ in 0..hands {
            scope.spawn(move || {
                loop {
                    let n = next.fetch_add(1, Ordering::Relaxed);
                    let Some(one) = all.get(n) else { break };
                    let of = std::thread::Builder::new().name(name(one)).spawn_scoped(scope, move || done(one));
                    came.lock().unwrap().push((n, of.unwrap().join().ok()));
                }
            });
        }
    });
    let mut came = came.into_inner().unwrap();
    came.sort_by_key(|of| of.0);
    let failed: Vec<String> = came.iter().filter(|of| of.1.is_none()).map(|of| name(&all[of.0])).collect();
    assert!(failed.is_empty(), "of {} side by side {} failed: {}", all.len(), failed.len(), failed.join(", "));
    came.into_iter().filter_map(|of| of.1).collect()
}

mod own_font;
pub mod pictures;
pub use own_font::{OWN, renamed};

/// The bytes of a font whose file says that its maker does not let it be
/// handed on: its table `OS/2` given the embedding right *restricted*.
pub fn restricted(mut bytes: Vec<u8>) -> Vec<u8> {
    let number = |at: usize| u16::from_be_bytes([bytes[at], bytes[at + 1]]) as usize;
    let tables = number(4);
    let record = (0..tables).map(|n| 12 + 16 * n).find(|at| &bytes[*at..*at + 4] == b"OS/2").expect("a table OS/2");
    let at = u32::from_be_bytes(bytes[record + 8..record + 12].try_into().unwrap()) as usize;
    // `fsType` comes after the version, the average width, the weight and the width.
    bytes[at + 8..at + 10].copy_from_slice(&2u16.to_be_bytes());
    bytes
}
