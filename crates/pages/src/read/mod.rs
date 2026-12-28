//! What reads: a document and its design made into what is to be set. It uses neither of the other two parts.

pub(crate) mod adjusting;
#[cfg(test)]
pub(crate) mod adjusting_tests;
pub(crate) mod asked;
pub(crate) mod behind;
mod borrowed;
pub(crate) mod carried;
pub(crate) mod cells;
#[cfg(test)]
mod cells_tests;
pub(crate) mod cleared;
pub(crate) mod colour;
pub(crate) mod counting;
pub(crate) mod design;
mod ends;
#[cfg(test)]
mod ends_tests;
pub(crate) mod fields;
#[cfg(test)]
mod fields_tests;
pub(crate) mod fonts;
pub(crate) mod formula;
pub(crate) mod heads;
mod kept;
#[cfg(test)]
mod kept_tests;
pub(crate) mod letters;
pub(crate) mod made;
#[cfg(test)]
mod made_tests;
pub(crate) mod order;
mod own;
pub(crate) mod picture;
pub(crate) mod reading;
#[cfg(test)]
pub(crate) mod reading_tests;
pub(crate) mod ready;
pub(crate) mod scripts;
mod serifs;
pub(crate) mod settings;
pub(crate) mod shapes;
pub(crate) mod sheet;
pub(crate) mod standing;
pub(crate) mod syllables;
mod toned;
pub(crate) mod within;
