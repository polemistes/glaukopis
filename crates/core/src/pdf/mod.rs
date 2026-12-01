//! What is done to a PDF as a file, the images in it and not the pages read
//! from it (reading is `ocr/`). A PDF made smaller by its images is
//! `smaller`; its pages made pictures, each a scan's own image where it is one,
//! is `pages`; how large each image is drawn, and what each page draws, is
//! `drawn`. What a file holds besides its pages is `holds`, and a copy of
//! it without what is chosen `without`. Many files done one after another
//! is `many`.

mod drawn;
pub mod holds;
pub mod many;
pub mod pages;
pub mod smaller;
pub mod things;
pub mod without;
pub(crate) mod work;
