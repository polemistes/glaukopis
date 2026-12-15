//! Colours of a screen turned into inks (a change of Glaukopis).
//!
//! A file for a printing press has nothing in it but the inks of the press
//! and special inks. Where a document is given inks ([`Document::set_inks`]), every colour
//! of a screen and every grey that comes to krilla, from whatever draws it,
//! is written as the four inks that it gives, and so are the dots of a
//! picture.
//!
//! [`Document::set_inks`]: crate::Document::set_inks

use std::fmt::Debug;

/// How the red, green and blue of a screen, and grey, become the four inks of
/// a press: cyan, magenta, yellow and black, each from 0 to 255.
pub trait Inks: Send + Sync + Debug {
    /// One colour of a screen.
    fn colour(&self, rgb: [u8; 3]) -> [u8; 4];
    /// One grey, where 0 is black and 255 white.
    fn grey(&self, luma: u8) -> [u8; 4];
    /// The dots of a picture, three to a dot, by the profile that the picture
    /// has where it has one, as four to a dot.
    fn dots(&self, rgb: &[u8], profile: Option<&[u8]>) -> Vec<u8>;
    /// The dots of a grey picture, one to a dot, by the profile that it has
    /// where it has one, as four to a dot.
    fn grey_dots(&self, luma: &[u8], profile: Option<&[u8]>) -> Vec<u8>;
}
