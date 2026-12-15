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

/// A colour as it is written where a document is given inks: one of a
/// screen, and a grey, as the four inks they give; inks as they are. A
/// special ink is as it is too: its look is made inks where its space is
/// written.
pub(crate) fn inked(
    inks: Option<&std::sync::Arc<dyn Inks>>,
    color: &crate::color::Color,
) -> crate::color::Color {
    match (inks, color) {
        (Some(inks), crate::color::Color::Regular(regular)) => {
            regular_inked(inks.as_ref(), *regular).into()
        }
        _ => color.clone(),
    }
}

/// A colour of a screen, a grey or inks, as inks.
pub(crate) fn regular_inked(
    inks: &dyn Inks,
    color: crate::color::RegularColor,
) -> crate::color::RegularColor {
    use crate::color::{cmyk, RegularColor};
    let [c, m, y, k] = match color {
        RegularColor::Rgb(rgb) => inks.colour([rgb.0, rgb.1, rgb.2]),
        RegularColor::Luma(luma) => inks.grey(luma.0),
        RegularColor::Cmyk(_) => return color,
    };
    cmyk::Color::new(c, m, y, k).into()
}

/// The space in which a group blends what is in it: the inks of the press
/// where the document has them, and else the colours of a screen.
pub(crate) fn group_color_space(
    sc: &crate::serialize::SerializeContext,
) -> crate::color::ColorSpace {
    let settings = sc.serialize_settings();
    match sc.inks() {
        Some(_) => crate::color::cmyk::color_space(&settings)
            .unwrap_or(crate::color::DeviceColorSpace::Cmyk.into())
            .into(),
        None => crate::color::rgb::color_space(settings.no_device_cs).into(),
    }
}
