//! What tells: of the pages when they are made. They are drawn and written, and all that is asked of them is answered.

pub(crate) mod booklet;
#[cfg(test)]
mod booklet_tests;
pub(crate) mod designs;
#[cfg(test)]
mod designs_tests;
pub(crate) mod drawing;
mod edges;
#[cfg(test)]
mod edges_tests;
pub(crate) mod everything;
pub(crate) mod for_files;
#[cfg(test)]
mod for_files_tests;
pub(crate) mod in_files;
pub(crate) mod lacks;
#[cfg(test)]
mod lacks_tests;
pub(crate) mod laying;
#[cfg(test)]
mod laying_tests;
pub(crate) mod letters;
#[cfg(test)]
mod letters_tests;
pub(crate) mod map;
#[cfg(test)]
pub(crate) mod map_tests;
pub(crate) mod on_pages;
#[cfg(test)]
mod on_pages_tests;
pub(crate) mod pdf;
pub(crate) mod repeated;
#[cfg(test)]
mod repeated_tests;
pub(crate) mod scripts;
mod telling;
pub(crate) mod told;
