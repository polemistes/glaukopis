//! What is done to a PDF as a file, the images in it and not the pages read
//! from it (reading is `ocr/`). A PDF made smaller by its images is
//! `smaller`; its pages made pictures, each a scan's own image where it is one,
//! is `pages`; how large each image is drawn, and what each page draws, is
//! `drawn`.

mod drawn;
pub mod pages;
pub mod smaller;
pub(crate) mod work;
