//! What is done to a PDF as a file, the images in it and not the pages read
//! from it (reading is `ocr/`). A PDF made smaller by its images is
//! `smaller`; how large each image is drawn is `drawn`.

mod drawn;
pub mod smaller;
