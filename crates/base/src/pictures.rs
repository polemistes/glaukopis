//! What a picture is, where the file of one is found, and a copy of it that
//! says nothing of itself.

use std::path::{Path, PathBuf};

use image::ImageFormat;

use crate::error::Error;
use crate::stored;
use crate::tr;

mod details;
pub use details::{ending_of, without_details};

/// The file of the library with this hash, in the library at `library_dir`,
/// where it is there: what a figure that names it shows. The library need
/// not be held for it.
pub fn file_of(library_dir: &Path, hash: &str) -> Option<PathBuf> {
    let stored = stored::find_by_hash(library_dir, hash)?;
    stored::absolute(library_dir, &stored).ok().filter(|p| p.is_file())
}

/// What kind of picture a file holds.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    Png,
    Jpeg,
    Svg,
    /// A kind that is read, and shown as PNG.
    Other(ImageFormat),
}

/// Whether what a file holds is a drawing (SVG).
pub fn is_svg(bytes: &[u8]) -> bool {
    let head = &bytes[..bytes.len().min(8192)];
    let Ok(text) = std::str::from_utf8(head).or_else(|e| std::str::from_utf8(&head[..e.valid_up_to()])) else {
        return false;
    };
    let text = text.trim_start_matches('\u{feff}').trim_start();
    if !text.starts_with('<') {
        return false;
    }
    // What stands before the picture itself: the declaration, remarks, the kind of document.
    let mut rest = text;
    loop {
        rest = rest.trim_start();
        if rest.starts_with("<?") {
            let Some(end) = rest.find("?>") else { return false };
            rest = &rest[end + 2..];
        } else if rest.starts_with("<!--") {
            let Some(end) = rest.find("-->") else { return false };
            rest = &rest[end + 3..];
        } else if rest.starts_with("<!") {
            let Some(end) = rest.find('>') else { return false };
            rest = &rest[end + 1..];
        } else {
            break;
        }
    }
    let Some(tag) = rest.strip_prefix('<') else { return false };
    let name: String = tag.chars().take_while(|c| !c.is_whitespace() && *c != '>' && *c != '/').collect();
    name == "svg" || name.ends_with(":svg")
}

/// What kind of image the bytes are, by what they hold and not by a name.
pub fn kind_of(bytes: &[u8]) -> Option<Kind> {
    match image::guess_format(bytes) {
        Ok(ImageFormat::Png) => Some(Kind::Png),
        Ok(ImageFormat::Jpeg) => Some(Kind::Jpeg),
        Ok(f @ (ImageFormat::Gif | ImageFormat::WebP | ImageFormat::Tiff | ImageFormat::Bmp)) => Some(Kind::Other(f)),
        _ => is_svg(bytes).then_some(Kind::Svg),
    }
}

/// What is said of a file that holds no picture.
pub fn not_a_picture() -> Error {
    Error::invalid(tr!("core-pictures-not-a-picture"))
}

/// What is said of a picture that cannot be read.
pub fn unreadable(e: image::ImageError) -> Error {
    Error::invalid(tr!("core-pictures-unreadable", error = e.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::pictures::SVG;

    #[test]
    fn what_is_a_drawing() {
        assert!(is_svg(SVG.as_bytes()));
        assert!(is_svg(b"\xef\xbb\xbf<svg xmlns=\"http://www.w3.org/2000/svg\"/>"));
        assert!(is_svg(b"<!DOCTYPE svg PUBLIC \"-//W3C//DTD SVG 1.1//EN\" \"x\"><svg:svg/>"));
        assert!(!is_svg(b"<svgx/>"));
        assert!(!is_svg(b"svg"));
        assert!(!is_svg(b"<?xml version=\"1.0\"?><html/>"));
    }
}
