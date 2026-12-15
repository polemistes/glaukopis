//! A printing press, as its profile says it prints: how the colours of a
//! screen and the greys that a document has are made the inks of the press,
//! for a PDF that has nothing else in it.
//!
//! The profiles that come with Glaukopis are in the folder `press` of its
//! resources, each named by its file; a writer may have one of their own,
//! which the document carries. Whatever draws into the file, krilla is told
//! of the press ([`krilla::inks::Inks`]) and asks it of every colour of a
//! screen and every grey, and of the dots of every picture. What is said in
//! inks already is not asked about, nor is a special ink.

use std::fmt;
use std::path::{Path, PathBuf};
use std::sync::Arc;

use moxcms::{ColorProfile, DataColorSpace, Layout, RenderingIntent, Transform8BitExecutor, TransformOptions};
use serde::{Deserialize, Serialize};

use super::super::fonts::resources;
use crate::error::{Error, Result};
use crate::tr;

/// The folder of the profiles that come with Glaukopis, in its resources.
pub const FOLDER: &str = "press";

/// Which press a PDF is made for, as it is asked for.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Pressed {
    pub profile: Profile,
    /// What is black ink alone, and all black, is printed over what is
    /// under it rather than cut out of it, where nothing else is said of it.
    pub black_over: bool,
}

/// Where the profile of a press is.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Profile {
    /// One that comes with Glaukopis, by the name of its file without `.icc`.
    Included(String),
    /// One of the writer's own, which the document carries, by its file.
    Own(PathBuf),
}

/// A press, by its profile, ready to make inks.
pub struct Press {
    /// What it is called, for what is said of it.
    pub name: String,
    /// The profile, as it is put into the file.
    profile: Arc<Vec<u8>>,
    pub black_over: bool,
    /// The colours of a screen, as the web means them (sRGB), made inks.
    screen: Arc<Transform8BitExecutor>,
    /// How light each amount of black ink alone prints, from none to all (`Lightness`).
    black: [f32; 256],
    /// Each grey of a screen, as black ink alone.
    greys: [[u8; 4]; 256],
}

impl fmt::Debug for Press {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Press").field("name", &self.name).field("black_over", &self.black_over).finish()
    }
}

impl Press {
    /// The press that is asked for.
    pub fn asked(pressed: &Pressed) -> Result<Press> {
        let (name, path) = match &pressed.profile {
            Profile::Included(name) => (name.clone(), included(name)),
            Profile::Own(path) => (path.file_stem().unwrap_or_default().to_string_lossy().into_owned(), path.clone()),
        };
        let bytes = std::fs::read(&path).map_err(|_| Error::NotFound(name.clone()))?;
        let mut press = Press::of(&name, bytes)?;
        press.black_over = pressed.black_over;
        Ok(press)
    }

    /// A press by its profile, with what is black printed over.
    pub fn of(name: &str, profile: Vec<u8>) -> Result<Press> {
        let unread = |message: String| Error::Invalid(tr!("core-pages-press-unread", name = name, message = message));
        let read = ColorProfile::new_from_slice(&profile).map_err(|e| unread(e.to_string()))?;
        if read.color_space != DataColorSpace::Cmyk {
            return Err(Error::Invalid(tr!("core-pages-press-not-inks", name = name)));
        }
        let options =
            TransformOptions { rendering_intent: RenderingIntent::RelativeColorimetric, ..Default::default() };
        let screen = ColorProfile::new_srgb()
            .create_transform_8bit(Layout::Rgb, &read, Layout::Rgba, options)
            .map_err(|e| unread(e.to_string()))?;
        let black = black_alone(&read, options).map_err(unread)?;
        let greys = std::array::from_fn(|luma| [0, 0, 0, black_for(screen_lightness(luma as f32 / 255.0), &black)]);
        Ok(Press { name: name.to_owned(), profile: Arc::new(profile), black_over: true, screen, black, greys })
    }

    /// Each of the 256 greys of a picture that has a profile of its own, as
    /// black ink alone; none where the profile is not one of greys.
    fn greys_by(&self, profile: &[u8]) -> Option<[u8; 256]> {
        let read = ColorProfile::new_from_slice(profile).ok().filter(|of| of.color_space == DataColorSpace::Gray)?;
        let options =
            TransformOptions { rendering_intent: RenderingIntent::RelativeColorimetric, ..Default::default() };
        let to_screen =
            read.create_transform_f32(Layout::Gray, &ColorProfile::new_srgb(), Layout::Rgb, options).ok()?;
        let greys: Vec<f32> = (0..256).map(|of| of as f32 / 255.0).collect();
        let mut shown = vec![0f32; 256 * 3];
        to_screen.transform(&greys, &mut shown).ok()?;
        Some(std::array::from_fn(|of| black_for(lightness(&shown[of * 3..of * 3 + 3]), &self.black)))
    }

    /// The profile, as the file has it.
    pub fn profile(&self) -> &[u8] {
        &self.profile
    }

    /// The names of the profiles that come with Glaukopis, in order.
    pub fn included() -> Vec<String> {
        let Ok(files) = std::fs::read_dir(resources().join(FOLDER)) else { return Vec::new() };
        let mut names: Vec<String> = files
            .flatten()
            .map(|file| file.path())
            .filter(|path| path.extension().is_some_and(|of| of == "icc"))
            .filter_map(|path| Some(path.file_stem()?.to_string_lossy().into_owned()))
            .collect();
        names.sort();
        names
    }
}

/// Where a profile that comes with Glaukopis is.
fn included(name: &str) -> PathBuf {
    let file = Path::new(name).file_name().map(|of| of.to_owned()).unwrap_or_default();
    resources().join(FOLDER).join(file).with_extension("icc")
}

impl krilla::inks::Inks for Press {
    fn colour(&self, rgb: [u8; 3]) -> [u8; 4] {
        if rgb[0] == rgb[1] && rgb[1] == rgb[2] {
            return self.grey(rgb[0]);
        }
        let mut inks = [0u8; 4];
        let _ = self.screen.transform(&rgb, &mut inks);
        inks
    }

    fn grey(&self, luma: u8) -> [u8; 4] {
        self.greys[usize::from(luma)]
    }

    fn dots(&self, rgb: &[u8], _profile: Option<&[u8]>) -> Vec<u8> {
        let mut inks = vec![0u8; rgb.len() / 3 * 4];
        let _ = self.screen.transform(&rgb[..rgb.len() / 3 * 3], &mut inks);
        inks
    }

    fn grey_dots(&self, luma: &[u8], profile: Option<&[u8]>) -> Vec<u8> {
        match profile.and_then(|profile| self.greys_by(profile)) {
            Some(greys) => luma.iter().flat_map(|of| [0, 0, 0, greys[usize::from(*of)]]).collect(),
            None => luma.iter().flat_map(|of| self.grey(*of)).collect(),
        }
    }
}

/// How light something is to the eye, as L* says it: 0 is black and 100
/// white. Of a colour of a screen, its red, green and blue from 0 to 1.
fn lightness(rgb: &[f32]) -> f32 {
    let linear = |of: f32| {
        let of = of.clamp(0.0, 1.0);
        if of <= 0.04045 { of / 12.92 } else { ((of + 0.055) / 1.055).powf(2.4) }
    };
    let luminance = 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
    let f = if luminance > 216.0 / 24389.0 { luminance.cbrt() } else { (24389.0 / 27.0 * luminance + 16.0) / 116.0 };
    116.0 * f - 16.0
}

/// How light a grey of a screen is, from 0 to 1.
fn screen_lightness(grey: f32) -> f32 {
    lightness(&[grey, grey, grey])
}

/// How light each amount of black ink alone prints on the press, from none
/// to all, as a screen shows it beside the paper, which is its white. It
/// never grows lighter as more is laid, whatever the profile says of it.
fn black_alone(press: &ColorProfile, options: TransformOptions) -> std::result::Result<[f32; 256], String> {
    let to_screen = press
        .create_transform_f32(Layout::Rgba, &ColorProfile::new_srgb(), Layout::Rgb, options)
        .map_err(|e| e.to_string())?;
    let inks: Vec<f32> = (0..256).flat_map(|of| [0.0, 0.0, 0.0, of as f32 / 255.0]).collect();
    let mut shown = vec![0f32; 256 * 3];
    to_screen.transform(&inks, &mut shown).map_err(|e| e.to_string())?;
    let mut black = [0f32; 256];
    for (amount, at) in black.iter_mut().enumerate() {
        *at = lightness(&shown[amount * 3..amount * 3 + 3]);
    }
    for amount in 1..256 {
        black[amount] = black[amount].min(black[amount - 1]);
    }
    Ok(black)
}

/// How much black ink alone prints a grey as light as is said (L*). The
/// screen goes from black to white, and black ink from the darkest that it
/// prints to the paper; so the one is laid over the other, and the darkest
/// grey is black ink at its full, white is no ink, and no two greys that a
/// screen tells apart become the same black where the ink can tell them
/// apart too.
fn black_for(lightness: f32, black: &[f32; 256]) -> u8 {
    let (paper, darkest) = (black[0], black[255]);
    if lightness <= 0.0 {
        return 255;
    }
    let wanted = darkest + (paper - darkest) * lightness.min(100.0) / 100.0;
    // The first amount that is as dark as that, or the one before it where that is nearer.
    let at = black.partition_point(|of| *of > wanted).min(255);
    let nearer = at > 0 && (black[at - 1] - wanted).abs() < (black[at] - wanted).abs();
    (if nearer { at - 1 } else { at }) as u8
}

#[cfg(test)]
mod greys_tests {
    use krilla::inks::Inks;

    use super::*;

    fn every_press() -> Vec<Press> {
        let pressed = |name: String| Pressed { profile: Profile::Included(name), black_over: true };
        Press::included().into_iter().map(|name| Press::asked(&pressed(name)).unwrap()).collect()
    }

    #[test]
    fn a_grey_is_black_ink_alone_from_none_to_all() {
        for press in every_press() {
            assert_eq!(press.grey(255), [0, 0, 0, 0], "white is no ink on {}", press.name);
            assert_eq!(press.grey(0), [0, 0, 0, 255], "black is black at its full on {}", press.name);
            assert_eq!(press.colour([0, 0, 0]), [0, 0, 0, 255]);
            assert_eq!(press.colour([128, 128, 128]), press.grey(128));
            for luma in 1..=255u8 {
                let (darker, lighter) = (press.grey(luma - 1), press.grey(luma));
                assert_eq!(lighter[..3], [0, 0, 0], "{} has only black in it", press.name);
                assert!(darker[3] >= lighter[3], "{}: grey {luma} is darker than the one before it", press.name);
            }
        }
    }

    /// How far each grey prints from the lightness it should have, in L*: the
    /// most of every grey, and that of the grey in the middle, `#777777`.
    #[test]
    fn a_grey_prints_as_light_as_it_should() {
        for press in every_press() {
            let (paper, darkest) = (press.black[0], press.black[255]);
            let off = |luma: u8| {
                let wanted = darkest + (paper - darkest) * screen_lightness(f32::from(luma) / 255.0) / 100.0;
                (press.black[usize::from(press.grey(luma)[3])] - wanted).abs()
            };
            let most = (0..=255u8).map(off).fold(0f32, f32::max);
            let middle = off(0x77);
            eprintln!(
                "{}: black ink alone L* {darkest:.1} to {paper:.1}; grey #777777 off by {middle:.2}, the most {most:.2}",
                press.name
            );
            assert!(middle < 0.5 && most < 1.0, "{}: {middle} {most}", press.name);
        }
    }

    #[test]
    fn a_grey_picture_is_printed_by_its_own_profile() {
        let press = every_press().remove(0);
        let plain = press.grey_dots(&[0, 128, 255], None);
        assert_eq!(plain, [press.grey(0), press.grey(128), press.grey(255)].concat());
        // Where the dots are said in light as it is, a middle value is lighter than on a screen.
        let linear = ColorProfile::new_gray_with_gamma(1.0).encode().unwrap();
        let own = press.grey_dots(&[0, 128, 255], Some(&linear));
        assert_eq!((own[3], own[11]), (255, 0));
        assert!(own[7] < plain[7], "{own:?} {plain:?}");
        // A profile that is not of greys is passed over.
        let colours = ColorProfile::new_srgb().encode().unwrap();
        assert_eq!(press.grey_dots(&[0, 128, 255], Some(&colours)), plain);
    }
}
