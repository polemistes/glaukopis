//! What is made of the files of the library that takes more than the files
//! themselves: their thumbnails, for which the first page of a PDF is drawn
//! (`small`), and many images looked into, edited and split at once, in a
//! process of its own (`batch`).

pub mod batch;
pub mod small;
