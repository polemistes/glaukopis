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
//!
//! A colour is made the inks that print it as it is, where the press can
//! print it, and else as near as it can (*relative colorimetric*): the
//! profiles that come with Glaukopis are made from measurements and have
//! that one way only, which they give for every other that is asked of them.
//! The darkest of a screen is made the darkest that the press prints, and all
//! else in proportion (*black point compensation*), so that the darks of a
//! photograph that differ stay apart: without it, all that is darker than
//! the press can print is the same ink, and on newsprint that is everything
//! darker than a middle grey. Colours and pictures are made so alike, so that
//! a picture and the ground that it stands on print the same where they are
//! the same on a screen. It is what Little CMS does when it is asked for the
//! same, and is held to it in the tests.

use std::collections::HashMap;
use std::fmt;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};

use moxcms::{
    CmsError, ColorProfile, DataColorSpace, Layout, ProfileClass, ProfileText, RenderingIntent, ToneReprCurve,
    Transform8BitExecutor, TransformOptions,
};
use serde::{Deserialize, Serialize};

use super::super::fonts::resources;
use glaukopis_base::error::{Error, Result};
use glaukopis_base::tr;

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
    /// The press as it is read, for the profiles that pictures have.
    read: ColorProfile,
    /// How much light the darkest that the press prints gives back, of what its paper does.
    darkest: f64,
    /// The colours of a screen, as the web means them (sRGB), made inks.
    screen: Arc<Transform8BitExecutor>,
    /// How light each amount of black ink alone prints, from none to all (`Lightness`).
    black: [f32; 256],
    /// The same of each profile that a picture has, by the profile; none where it is no profile of a screen.
    pictures: Mutex<HashMap<u128, Option<Arc<Transform8BitExecutor>>>>,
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
        let darkest = darkest(&read).map_err(|e| unread(e.to_string()))?;
        let screen = made(&ColorProfile::new_srgb(), &read, darkest).map_err(|e| unread(e.to_string()))?;
        let options =
            TransformOptions { rendering_intent: RenderingIntent::RelativeColorimetric, ..Default::default() };
        let black = black_alone(&read, options).map_err(unread)?;
        let greys = std::array::from_fn(|luma| [0, 0, 0, black_for(screen_lightness(luma as f32 / 255.0), &black)]);
        let pictures = Mutex::new(HashMap::new());
        let profile = Arc::new(profile);
        Ok(Press { name: name.to_owned(), profile, black_over: true, read, darkest, screen, black, pictures, greys })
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

    /// A colour of a screen made inks by the profile, also where it is a grey:
    /// as what is mixed from colours is, so that it is mixed alike throughout.
    pub fn of_screen(&self, rgb: [u8; 3]) -> [u8; 4] {
        let mut inks = [0u8; 4];
        let _ = self.screen.transform(&rgb, &mut inks);
        inks
    }

    /// How many profiles of pictures it has been asked about.
    #[cfg(test)]
    pub(super) fn profiles_asked(&self) -> usize {
        self.pictures.lock().unwrap().len()
    }

    /// How the colours of a picture with this profile are made inks; none
    /// where it is no profile of red, green and blue that can be read. Each is
    /// made once.
    fn picture(&self, profile: &[u8]) -> Option<Arc<Transform8BitExecutor>> {
        let key = typst::utils::hash128(profile);
        let mut pictures = self.pictures.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        pictures
            .entry(key)
            .or_insert_with(|| {
                let own = ColorProfile::new_from_slice(profile).ok()?;
                (own.color_space == DataColorSpace::Rgb).then_some(())?;
                made(&own, &self.read, self.darkest).ok()
            })
            .clone()
    }

    /// The profile, as the file has it.
    pub fn profile(&self) -> &[u8] {
        &self.profile
    }

    /// The names of the profiles that come with Glaukopis, in order.
    #[cfg(test)]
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

/// What a profile says of itself, where it is that of a press that prints
/// in four inks and can be printed by; else what is wrong with it, as the
/// writer is told it. `name` is the file's, for what is said, and for what
/// the profile is called where it says nothing of itself.
pub fn said_of(name: &str, profile: &[u8]) -> Result<String> {
    let press = Press::of(name, profile.to_vec())?;
    if !matches!(press.read.profile_class, ProfileClass::OutputDevice | ProfileClass::ColorSpace) {
        return Err(Error::Invalid(tr!("core-pages-press-not-inks", name = name)));
    }
    Ok(described(&press.read).unwrap_or_else(|| name.to_owned()))
}

/// What a profile says that it is, in English where it says it in more
/// languages than one; none where it says nothing.
fn described(profile: &ColorProfile) -> Option<String> {
    let said = match profile.description.as_ref()? {
        ProfileText::PlainString(said) => said.clone(),
        ProfileText::Localizable(each) => {
            let english = each.iter().find(|said| said.language.eq_ignore_ascii_case("en"));
            english.or(each.first())?.value.clone()
        }
        ProfileText::Description(said) if !said.unicode_string.trim().is_empty() => said.unicode_string.clone(),
        ProfileText::Description(said) => said.ascii_string.clone(),
    };
    let said: String = said.chars().filter(|of| !of.is_control()).collect();
    Some(said.trim().to_owned()).filter(|said| !said.is_empty())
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
        self.of_screen(rgb)
    }

    fn grey(&self, luma: u8) -> [u8; 4] {
        self.greys[usize::from(luma)]
    }

    fn dots(&self, rgb: &[u8], profile: Option<&[u8]>) -> Vec<u8> {
        let made = profile.and_then(|profile| self.picture(profile));
        let made = made.as_ref().unwrap_or(&self.screen);
        let mut inks = vec![0u8; rgb.len() / 3 * 4];
        let _ = made.transform(&rgb[..rgb.len() / 3 * 3], &mut inks);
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

/// The way that every colour is made inks (see the head of this file).
fn options() -> TransformOptions {
    TransformOptions { rendering_intent: RenderingIntent::RelativeColorimetric, ..Default::default() }
}

/// How the colours said by a profile of red, green and blue are made the
/// inks of a press, with the darkest of them made the darkest it prints.
fn made(
    source: &ColorProfile,
    press: &ColorProfile,
    darkest: f64,
) -> std::result::Result<Arc<Transform8BitExecutor>, CmsError> {
    let source = lifted(source, darkest).unwrap_or_else(|| source.clone());
    source.create_transform_8bit(Layout::Rgb, press, Layout::Rgba, options())
}

/// How many steps the curves of a profile are made of, where they are lifted.
const STEPS: usize = 4096;

/// A profile of red, green and blue whose black gives back as much light as
/// the darkest of the press does, and all else in proportion. Its light is
/// what its curves give, which its matrix makes the colours that are mixed:
/// so to lift the curves is to lift every colour towards white alike, as
/// Little CMS does it. None where a profile says its colours by tables, as
/// few of pictures do: those are made inks as they are.
fn lifted(source: &ColorProfile, darkest: f64) -> Option<ColorProfile> {
    let tables = [&source.lut_a_to_b_perceptual, &source.lut_a_to_b_colorimetric, &source.lut_a_to_b_saturation];
    if source.color_space != DataColorSpace::Rgb || tables.iter().any(|table| table.is_some()) {
        return None;
    }
    let lift = |curve: &Option<ToneReprCurve>| {
        let light = curve.as_ref()?.make_linear_evaluator().ok()?;
        let step = |n: usize| {
            let light = f64::from(light.evaluate_value(n as f32 / (STEPS - 1) as f32)).clamp(0.0, 1.0);
            ((darkest + (1.0 - darkest) * light) * 65535.0).round() as u16
        };
        Some(ToneReprCurve::Lut((0..STEPS).map(step).collect()))
    };
    let mut lifted = source.clone();
    // Its curves, not what it says of itself otherwise, are what is used.
    lifted.cicp = None;
    lifted.red_trc = Some(lift(&source.red_trc)?);
    lifted.green_trc = Some(lift(&source.green_trc)?);
    lifted.blue_trc = Some(lift(&source.blue_trc)?);
    Some(lifted)
}

/// How much light the darkest that a press prints gives back, of what its
/// paper does, found as Little CMS finds it for this way
/// (`cmsDetectDestinationBlackPoint`): each grey is made inks and those read
/// back as what they print. Where the greys come back as they were asked
/// for, but for the darkest, which are as dark as the press prints, that is
/// its black; where its darks bend away from what is asked, the black is
/// where the straight part of them would come to none.
fn darkest(press: &ColorProfile) -> std::result::Result<f64, CmsError> {
    let screen = ColorProfile::new_srgb();
    let perceptual = TransformOptions { rendering_intent: RenderingIntent::Perceptual, ..Default::default() };
    let first = screen.create_transform_f64(Layout::Rgb, press, Layout::Rgba, perceptual)?;
    let to = screen.create_transform_f64(Layout::Rgb, press, Layout::Rgba, options())?;
    let back = press.create_transform_f64(Layout::Rgba, &screen, Layout::Rgb, options())?;
    // The grey of a screen that is so light (L*, 0 to 100), and how light it is again when it has been printed.
    let printed = |by: &Arc<moxcms::TransformF64Executor>, light: f64| {
        let grey = encoded(lightness_to_light(light));
        let (mut inks, mut seen) = ([0.0; 4], [0.0; 3]);
        let _ = by.transform(&[grey; 3], &mut inks);
        let _ = back.transform(&inks, &mut seen);
        let [r, g, b] = seen.map(decoded);
        light_to_lightness(0.2225045 * r + 0.7168786 * g + 0.0606169 * b)
    };
    let first = printed(&first, 0.0).clamp(0.0, 50.0);
    let asked: Vec<f64> = (0..256).map(|n| f64::from(n) * 100.0 / 255.0).collect();
    let mut came: Vec<f64> = asked.iter().map(|light| printed(&to, *light)).collect();
    for n in (1..255).rev() {
        came[n] = came[n].min(came[n + 1]);
    }
    let (least, most) = (came[0], came[255]);
    if least >= most {
        return Ok(lightness_to_light(first));
    }
    let straight = asked
        .iter()
        .zip(&came)
        .all(|(asked, came)| *asked <= least + 0.2 * (most - least) || (asked - came).abs() < 4.0);
    if straight {
        return Ok(lightness_to_light(first));
    }
    // The darks between a tenth and half of the way, fitted with a curve of the second degree, and where that is nought.
    let darks: Vec<(f64, f64)> = asked
        .iter()
        .zip(&came)
        .map(|(asked, came)| (*asked, (came - least) / (most - least)))
        .filter(|(_, part)| (0.1..0.5).contains(part))
        .collect();
    Ok(lightness_to_light(nought_of_fitted(&darks).unwrap_or(first)))
}

/// Where the curve of the second degree that is nearest to the points comes
/// to nought, from 0 to 50; none where there is no such curve.
fn nought_of_fitted(points: &[(f64, f64)]) -> Option<f64> {
    if points.len() < 4 {
        return None;
    }
    let sum = |of: &dyn Fn(f64, f64) -> f64| points.iter().map(|(x, y)| of(*x, *y)).sum::<f64>();
    let (x1, x2, x3, x4) = (sum(&|x, _| x), sum(&|x, _| x * x), sum(&|x, _| x.powi(3)), sum(&|x, _| x.powi(4)));
    let (y, yx, yx2) = (sum(&|_, y| y), sum(&|x, y| y * x), sum(&|x, y| y * x * x));
    let m = [[points.len() as f64, x1, x2], [x1, x2, x3], [x2, x3, x4]];
    let determinant = |m: [[f64; 3]; 3]| {
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
            + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    };
    let whole = determinant(m);
    if whole.abs() < 1e-12 {
        return None;
    }
    let solved = |column: usize| {
        let mut with = m;
        for (row, value) in [y, yx, yx2].into_iter().enumerate() {
            with[row][column] = value;
        }
        determinant(with) / whole
    };
    let (c, b, a) = (solved(0), solved(1), solved(2));
    if a.abs() < 1e-10 {
        return (b.abs() >= 1e-10).then(|| (-c / b).clamp(0.0, 50.0));
    }
    let d = b * b - 4.0 * a * c;
    (d > 0.0).then(|| ((-b + d.sqrt()) / (2.0 * a)).clamp(0.0, 50.0))
}

/// How light a colour looks (L*, 0 to 100), of how much light it gives back (Y, 0 to 1), and the other way.
fn light_to_lightness(light: f64) -> f64 {
    if light > 216.0 / 24389.0 { 116.0 * light.cbrt() - 16.0 } else { light * 24389.0 / 27.0 }
}

fn lightness_to_light(lightness: f64) -> f64 {
    let f = (lightness + 16.0) / 116.0;
    if f > 6.0 / 29.0 { f.powi(3) } else { 3.0 * (6.0f64 / 29.0).powi(2) * (f - 4.0 / 29.0) }
}

/// A part of red, green or blue as the web says it (sRGB), of the light that it gives, and the other way.
fn encoded(light: f64) -> f64 {
    if light <= 0.0031308 { light * 12.92 } else { 1.055 * light.powf(1.0 / 2.4) - 0.055 }
}

fn decoded(said: f64) -> f64 {
    if said <= 0.04045 { said / 12.92 } else { ((said + 0.055) / 1.055).powf(2.4) }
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

#[cfg(test)]
mod said_tests {
    use super::*;

    #[test]
    fn a_profile_of_a_press_says_what_it_is_and_one_of_a_screen_is_refused() {
        for name in Press::included() {
            let bytes = std::fs::read(included(&name)).unwrap();
            let said = said_of(&name, &bytes).unwrap();
            assert!(!said.is_empty() && !said.contains('\0'), "{name} says {said:?}");
        }
        let coated = std::fs::read(included("FOGRA39L_coated")).unwrap();
        assert!(said_of("coated.icc", &coated).unwrap().contains("FOGRA39"));

        let screen = ColorProfile::new_srgb().encode().unwrap();
        let refused = said_of("screen.icc", &screen).unwrap_err().to_string();
        assert!(refused.contains("screen.icc"), "{refused}");
        assert!(said_of("words.icc", b"no profile at all").is_err());
    }
}
