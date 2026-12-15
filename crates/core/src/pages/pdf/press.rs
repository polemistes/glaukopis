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
    /// Each grey, as black ink alone.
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
        let mut greys = [[0u8; 4]; 256];
        for (luma, grey) in greys.iter_mut().enumerate() {
            *grey = [0, 0, 0, 255 - luma as u8];
        }
        Ok(Press { name: name.to_owned(), profile: Arc::new(profile), black_over: true, screen, greys })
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

    fn grey_dots(&self, luma: &[u8], _profile: Option<&[u8]>) -> Vec<u8> {
        luma.iter().flat_map(|of| self.grey(*of)).collect()
    }
}
