//! An image as the ground of a page or of a box, as it is said where a colour would stand: `image(<hash>.<extension>
//! <name>, whole, 40%)`. The name is what its file is called, written as in an address, so that nothing in it ends what is
//! said; `whole` says that all of it is seen, where it else fills the room and is cut; and the last is how much of it
//! shows, where that is not all. A paragraph has none: there what is said is no ground (`Design::name_ground`).

use std::path::Path;

use super::picture::{self, Framed, Shown};
use super::shapes::Shape;
use super::sheet::Fit;

/// What it is thought to be where one colour is asked for, as a picture that is not there is drawn.
const GREY: &str = "#d9d9d9";

#[derive(Debug, Clone, PartialEq)]
pub struct Behind {
    /// Its file, by its hash.
    pub file: String,
    pub extension: String,
    pub name: String,
    pub fit: Fit,
    /// How much of it shows, 1 for all.
    pub opacity: f64,
}

impl Behind {
    /// What is said of a ground, where that is an image.
    pub fn read(said: &str) -> Option<Behind> {
        let inner = said.trim().strip_prefix("image(")?.strip_suffix(')')?;
        let mut parts = inner.split(',').map(str::trim);
        let first = parts.next()?;
        let (stored, name) = first.split_once(char::is_whitespace).unwrap_or((first, ""));
        let (file, extension) = stored.split_once('.').unwrap_or((stored, ""));
        if !glaukopis_base::stored::is_hash(file) {
            return None;
        }
        let (mut fit, mut opacity) = (Fit::Fill, 1.0);
        for part in parts {
            match part.strip_suffix('%') {
                Some(share) => opacity = share.trim().parse::<f64>().ok().filter(|of| of.is_finite())? / 100.0,
                None if part == "whole" => fit = Fit::Whole,
                None if part == "fill" => fit = Fit::Fill,
                None => return None,
            }
        }
        Some(Behind {
            file: file.to_owned(),
            extension: extension.to_ascii_lowercase(),
            name: plain(name.trim()),
            fit,
            opacity: opacity.clamp(0.0, 1.0),
        })
    }

    /// The image itself, where its file is there; `folder` has the files of pictures.
    pub fn shown(&self, folder: Option<&Path>) -> Option<Shown> {
        picture::load(folder?, (&self.file, &self.extension), "", (None, None))
    }

    /// How it stands in a room that is cut to a shape.
    pub fn framed(&self, shape: &Shape, corners: f64) -> Framed {
        Framed { fit: self.fit, opacity: self.opacity, shape: shape.clone(), corners, ..Framed::default() }
    }
}

/// The colour of a ground of a page or a box as the web writes it, of one that shades the first, and of an image a grey.
pub fn hex(said: &str) -> Option<String> {
    if Behind::read(said).is_some() { Some(GREY.to_owned()) } else { super::colour::hex(said) }
}

/// Words that were written as in an address, as they are read; as they stand where they are no such thing.
fn plain(written: &str) -> String {
    let mut out = Vec::with_capacity(written.len());
    let mut rest = written.as_bytes();
    while let Some((&first, after)) = rest.split_first() {
        let two = after.get(..2).and_then(|two| std::str::from_utf8(two).ok());
        match two.and_then(|two| u8::from_str_radix(two, 16).ok()).filter(|_| first == b'%') {
            Some(byte) => {
                out.push(byte);
                rest = &after[2..];
            }
            None => {
                out.push(first);
                rest = after;
            }
        }
    }
    String::from_utf8(out).unwrap_or_else(|_| written.to_owned())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_image_as_a_ground_is_read_as_it_is_written() {
        let hash = "a1".repeat(32);
        let read = |said: String| Behind::read(&said);
        let of = read(format!("image({hash}.JPG A%20sea%2C%20%281%29.jpg, whole, 40%)")).unwrap();
        assert_eq!((of.file.as_str(), of.extension.as_str(), of.name.as_str()), (&*hash, "jpg", "A sea, (1).jpg"));
        assert_eq!((of.fit, of.opacity), (Fit::Whole, 0.4));
        let of = read(format!("image({hash}.png)")).unwrap();
        assert_eq!((of.fit, of.opacity, of.name.as_str()), (Fit::Fill, 1.0, ""));
        // A share that is no such thing, a word that means nothing, and a file that has no hash.
        for said in [format!("image({hash}.png, 4x%)"), format!("image({hash}.png, large)"), "image(sea.png)".into()] {
            assert_eq!(read(said), None);
        }
        assert_eq!(hex(&format!("image({hash}.png)")).as_deref(), Some(GREY));
        assert_eq!(hex("#fff").as_deref(), Some("#ffffff"));
    }
}
