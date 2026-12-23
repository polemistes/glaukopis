//! The library as the place where the images of figures are found, and where
//! images that arrive from elsewhere are kept (`Images` and `KeepImages` of
//! `files/figures.rs`).

use std::path::PathBuf;
use std::sync::{Mutex, PoisonError};

use super::{FileView, Library};
use crate::error::Result;
use crate::files::attachments;
use crate::files::figures::{Image, Images, KeepImages};

impl From<&FileView> for Image {
    fn from(view: &FileView) -> Self {
        Image {
            hash: view.hash.clone(),
            name: view.name.clone(),
            extension: view.name.rsplit_once('.').map(|(_, e)| e.to_ascii_lowercase()).unwrap_or_default(),
            width: view.width,
            height: view.height,
            alt: view.alt.clone(),
        }
    }
}

impl Images for Library {
    fn image(&self, hash: &str) -> Option<(Image, PathBuf)> {
        let record = self.files.get(hash)?;
        let path = attachments::absolute(&self.dir, &record.path).ok().filter(|p| p.is_file())?;
        let extension = record.name.rsplit_once('.').map(|(_, e)| e.to_ascii_lowercase()).unwrap_or_default();
        let image = Image {
            hash: record.hash.clone(),
            name: record.name.clone(),
            extension,
            width: record.width,
            height: record.height,
            alt: record.alt.clone(),
        };
        Some((image, path))
    }
}

impl Images for Mutex<Library> {
    fn image(&self, hash: &str) -> Option<(Image, PathBuf)> {
        self.lock().unwrap_or_else(PoisonError::into_inner).image(hash)
    }
}

impl KeepImages for Mutex<Library> {
    fn keep(&self, image: &Image, bytes: &[u8]) -> Result<bool> {
        let is_font = glaukopis_pages::font_ending(bytes).is_some();
        let mut library = self.lock().unwrap_or_else(PoisonError::into_inner);
        if is_font {
            library.keep_font(&image.hash, &image.name, bytes)
        } else if super::profiles::is_profile(bytes) {
            library.keep_profile(&image.hash, &image.name, bytes)
        } else {
            library.keep_image(image, bytes)
        }
    }
}
