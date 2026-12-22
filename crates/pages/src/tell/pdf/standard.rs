//! What a PDF says of itself as a whole by the standard it is made by: a file
//! for a printing press is of PDF/X-4 (ISO 15930-7), and one for an archive of
//! PDF/A-2b (ISO 19005-2, the kind that needs no marks for reading aloud). A
//! file for a screen is of none.
//!
//! The copy of krilla writes what a file of PDF/X-4 says of itself where it is
//! told of the press (`krilla::configure::PdfX`, its README lists the change),
//! and krilla itself all that PDF/A-2b asks, and refuses a file that cannot be
//! of it; what it refuses is said here in words.
//!
//! **What each part of a file for a press answers to** in PDF/X-4, and who
//! writes it:
//!
//! | The standard asks | Where it is |
//! | --- | --- |
//! | The version of PDF is 1.6 at the most | [`settle`] |
//! | One output intent of the kind `GTS_PDFX`, with the profile of the press in it (`DestOutputProfile`), an output profile in inks of ICC.1:2004-10 or earlier | [`pdfx`], written by krilla |
//! | The name of what it prints by (`OutputConditionIdentifier`): a characterization in the registry at `http://www.color.org` (`RegistryName`), or `Custom` with words (`Info`) | [`pdfx`], [`REGISTERED`] |
//! | The version of the standard in the info (`GTS_PDFXVersion`) and the same in the XMP (`pdfxid:GTS_PDFXVersion`) | krilla |
//! | `Trapped` as `True` or `False` in the info, and the same in the XMP (`pdf:Trapped`) | krilla: `False`, nothing is trapped |
//! | A title (`Title`, `dc:title`) | [`about`]: the document's, or *Untitled* |
//! | When it was made and changed (`CreationDate`, `ModDate`, `xmp:CreateDate`, `xmp:ModifyDate`), alike in both | `About::told`, written by krilla |
//! | An identifier of the file (`ID` of the trailer, `xmpMM:DocumentID`), a version (`xmpMM:VersionID`) and what rendition it is (`xmpMM:RenditionClass`) | krilla |
//! | Every page has a `TrimBox`, and a `BleedBox` where it is printed past its edge, within its `MediaBox` | `sheet` of `pdf.rs` |
//! | No annotation is within what is printed | [`links`]: the links of the document are left out |
//! | No colour but inks (`DeviceCMYK`, and special inks whose look is in inks); groups blended in inks | `press.rs`, `paints.rs`, `pictures.rs`, and the copy of krilla (`inks`) |
//! | Every font is in the file | krilla puts in every font that is used |
//! | No encryption, no actions, no JavaScript, no forms, no PostScript, no transfer functions or halftones | none is ever written |
//!
//! Where the standard was not plain, it was decided so: the condition is
//! named by what the profile says of itself (its `desc`), since that names the
//! characterization it was made from; the links of the document go, since a
//! link is an annotation, which the standard allows only outside what is
//! printed, and a sheet of paper is not clicked; the bookmarks stay, as they
//! are no annotations and lead by a place (`Dest`) and not by an action.
//! Whether a file is of the standard is told only by a program that checks
//! it, as Acrobat's, or by a printer.

use std::borrow::Cow;
use std::sync::Arc;

use krilla::SerializeSettings;
use krilla::configure::{Archival, ConfigurationBuilder, PdfVersion, PdfX, ValidationError};
use krilla::error::KrillaError;
use krilla::icc::ICCProfile;
use moxcms::{ColorProfile, ProfileText};

use super::press::{FOLDER, Press};
use super::{About, Kind, failed};
use crate::read::fonts::resources;
use glaukopis_base::error::{Error, Result};
use glaukopis_base::tr;

/// The characterizations that the profiles which come with Glaukopis are made
/// from, by what each says of itself, with their names in the registry of
/// them at the ICC.
pub(super) const REGISTERED: [(&str, &str); 13] = [
    ("FOGRA27L Coated", "FOGRA27"),
    ("FOGRA28L Web Coated", "FOGRA28"),
    ("FOGRA29L Uncoated", "FOGRA29"),
    ("FOGRA30L Uncoated Yellowish", "FOGRA30"),
    ("FOGRA39L Coated", "FOGRA39"),
    ("FOGRA40L SC Paper", "FOGRA40"),
    ("FOGRA45L Lightweight Coated", "FOGRA45"),
    ("FOGRA47L Uncoated", "FOGRA47"),
    ("GRACoL TR006 Coated", "CGATS TR 006"),
    ("IFRA26S 2004 Newsprint", "IFRA26"),
    ("SNAP TR002 Newsprint", "CGATS TR 002"),
    ("SWOP TR003 Coated", "CGATS TR 003"),
    ("SWOP TR005 Coated", "CGATS TR 005"),
];

/// The registry of characterizations.
pub(super) const REGISTRY: &str = "http://www.color.org";

/// The profile that colours said in inks are taken to be in, in a file for an
/// archive, which may say no colour without one: that of the usual press in
/// Europe. A colour said in inks is rare in what is not for a press.
const INKS_IN_AN_ARCHIVE: &str = "FOGRA39L_coated.icc";

/// The settings of a file for what it is made for.
pub(super) fn settle(settings: &mut SerializeSettings, kind: &Kind) {
    match kind {
        Kind::Screen => {}
        Kind::Print { .. } => {
            settings.configuration =
                ConfigurationBuilder::new().with_version(PdfVersion::Pdf16).finish().expect("PDF 1.6 is a version");
        }
        Kind::Archive => {
            settings.configuration = ConfigurationBuilder::new()
                .with_archival_validator(Archival::A2_B)
                .finish()
                .expect("PDF/A-2b has versions of its own");
            let profile = std::fs::read(resources().join(FOLDER).join(INKS_IN_AN_ARCHIVE)).ok();
            settings.cmyk_profile = profile.and_then(|of| ICCProfile::new(&of));
        }
    }
}

/// What a file for a press says of the press: its profile, and the name of
/// what it prints by.
pub(super) fn pdfx(press: &Arc<Press>) -> Result<PdfX> {
    let bytes = press.profile();
    let refused = || Error::Invalid(tr!("core-pages-press-not-inks", name = press.name.as_str()));
    // An output profile in inks (`prtr`, `CMYK`), of ICC.1:2004-10 (4.2) or earlier.
    if bytes.get(12..20) != Some(b"prtrCMYK") {
        return Err(refused());
    }
    let (major, minor) = (bytes[8], bytes[9] >> 4);
    if (major, minor) > (4, 2) {
        let version = format!("{major}.{minor}");
        return Err(Error::Invalid(tr!("core-pages-press-too-new", name = press.name.as_str(), version = version)));
    }
    let profile = ICCProfile::new(bytes).ok_or_else(refused)?;
    let says = says(bytes).unwrap_or_else(|| press.name.clone());
    let registered = REGISTERED.iter().find(|(of, _)| *of == says).map(|(_, name)| *name);
    Ok(match registered {
        Some(name) => PdfX::new(profile, name.into()).registry_name(REGISTRY.into()).output_condition(says),
        None => PdfX::new(profile, "Custom".into()).output_condition(says.clone()).info(says),
    })
}

/// What a profile says of itself, in English where it says it in more than one language.
pub(super) fn says(profile: &[u8]) -> Option<String> {
    let read = ColorProfile::new_from_slice(profile).ok()?;
    let said = match read.description? {
        ProfileText::PlainString(said) => said,
        ProfileText::Description(said) => said.ascii_string,
        ProfileText::Localizable(all) => {
            let english = all.iter().find(|of| of.language == "en");
            english.or(all.first())?.value.clone()
        }
    };
    let said = said.trim_matches(|of: char| of.is_whitespace() || of == '\0');
    (!said.is_empty()).then(|| said.to_owned())
}

/// What the file says of the document: a file for a press has a title, as its
/// standard asks.
pub(super) fn about<'a>(about: &'a About, kind: &Kind) -> Cow<'a, About> {
    match kind {
        Kind::Print { .. } if about.title.trim().is_empty() => {
            Cow::Owned(About { title: tr!("core-pages-untitled"), ..about.clone() })
        }
        _ => Cow::Borrowed(about),
    }
}

/// Whether what words lead to is in the file: not in one for a press.
pub(super) fn links(kind: &Kind) -> bool {
    !matches!(kind, Kind::Print { .. })
}

/// Why a file could not be written: for an archive, what of the document it
/// cannot have, in words.
pub(super) fn refused(error: KrillaError, kind: &Kind) -> Error {
    let KrillaError::Validation(errors) = &error else { return failed(error) };
    if !matches!(kind, Kind::Archive) {
        return failed(error);
    }
    let Some((first, _)) = errors.first() else { return failed(error) };
    let page = |at: &Option<krilla::surface::Location>| at.map_or(0, |at| at.get());
    let why = match first {
        ValidationError::ContainsNotDefGlyph(_, at, letters) => {
            tr!("core-pages-archive-letters", letters = letters.as_str(), page = page(at))
        }
        ValidationError::RestrictedLicense(font) => {
            tr!("core-pages-archive-licence", font = font.postscript_name().unwrap_or_default())
        }
        ValidationError::ContainsPostScript(at) => tr!("core-pages-archive-shading", page = page(at)),
        ValidationError::InconsistentSeparationFallback(ink) => {
            let name = match ink {
                krilla::color::separation::SeparationColorant::Custom(name) => name.as_str(),
                _ => "",
            };
            tr!("core-pages-archive-ink", name = name)
        }
        ValidationError::TooManyIndirectObjects | ValidationError::TooLongString => {
            tr!("core-pages-archive-too-large")
        }
        _ => tr!("core-pages-archive-not-made"),
    };
    Error::Invalid(why)
}
