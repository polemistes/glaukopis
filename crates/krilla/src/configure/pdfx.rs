//! A file of PDF/X-4 (ISO 15930-7), the standard that printing presses ask
//! for (a change of Glaukopis).
//!
//! What krilla writes of such a file as a whole, where a document is asked
//! for one ([`Document::set_pdfx`]): the press that it is printed by, as an
//! output intent of the kind `GTS_PDFX` with the profile of the press in it;
//! the version of the standard, in the document's info (`GTS_PDFXVersion`)
//! and in its XMP (`pdfxid:GTS_PDFXVersion`); that it is not trapped
//! (`Trapped`, in both); and in its XMP a version and the rendition that it
//! is. What its pages must have (a `TrimBox`, a `BleedBox` within the media)
//! and that nothing in them is of a screen is for the one who draws them,
//! as are the version of PDF that the standard allows (1.6, set by the
//! configuration) and a title, which the standard asks for.
//!
//! [`Document::set_pdfx`]: crate::Document::set_pdfx

use crate::graphics::icc::ICCProfile;

/// The press that a file of PDF/X-4 is printed by, as its output intent says
/// it.
#[derive(Clone, Debug)]
pub struct PdfX {
    pub(crate) profile: ICCProfile<4>,
    pub(crate) identifier: String,
    pub(crate) registry: Option<String>,
    pub(crate) condition: Option<String>,
    pub(crate) info: Option<String>,
}

impl PdfX {
    /// The version of the standard, as the file says it.
    pub const VERSION: &'static str = "PDF/X-4";

    /// A press by its profile, and the name of what it prints by
    /// (`OutputConditionIdentifier`): a name in a registry of such
    /// (`FOGRA39`), or `Custom` where there is none.
    pub fn new(profile: ICCProfile<4>, identifier: String) -> Self {
        Self {
            profile,
            identifier,
            registry: None,
            condition: None,
            info: None,
        }
    }

    /// The registry where the name is (`RegistryName`), as
    /// `http://www.color.org`.
    pub fn registry_name(mut self, registry: String) -> Self {
        self.registry = Some(registry);
        self
    }

    /// What it prints by, in words (`OutputCondition`).
    pub fn output_condition(mut self, condition: String) -> Self {
        self.condition = Some(condition);
        self
    }

    /// What the press is, where its name is in no registry (`Info`).
    pub fn info(mut self, info: String) -> Self {
        self.info = Some(info);
        self
    }
}
