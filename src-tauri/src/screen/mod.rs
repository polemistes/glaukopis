//! The screen read once, whole, by the way each kind of system gives every
//! program (record 0164; *What a system gives* in
//! `docs/plans/a-part-of-the-screen-cut.md`): Windows by its drawing
//! interface (GDI), macOS by `screencapture`, Linux on X11 through X, and
//! Linux on Wayland through the desktop portal, or `grim` where the desktop
//! has no piece of the portal for the screen. Nothing is made for one
//! desktop. What comes is a picture held in memory (the core's `Screen`);
//! a file a system wrote it to is deleted as soon as it is read.

use glaukopis_core::notebook::cut::Screen;

#[cfg(target_os = "linux")]
mod grim;
#[cfg(target_os = "linux")]
mod linux;
#[cfg(target_os = "linux")]
mod portal;
#[cfg(target_os = "linux")]
mod x11;

#[cfg(windows)]
mod gdi;

#[cfg(target_os = "macos")]
mod macos;

/// Why no picture of the screen came.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Unread {
    /// The user gave it up in the desktop's own window: nothing is said.
    /// Only a desktop of Linux has such a window.
    #[cfg_attr(not(target_os = "linux"), allow(dead_code))]
    GivenUp,
    /// There is no way to read the screen here: the sentence says what is
    /// missing. Windows always has its way.
    #[cfg_attr(windows, allow(dead_code))]
    NoWay(String),
    /// The system was asked and refused, or failed: the sentence says what it said.
    Failed(String),
}

/// Reads the whole screen, by the way of the system and, on Linux, of the
/// session. Waits as long as the system asks the user (the portal's
/// question, a desktop's own window): a cut is begun by the writer, who is
/// there to answer.
pub fn read() -> Result<Screen, Unread> {
    #[cfg(target_os = "linux")]
    {
        linux::read()
    }
    #[cfg(windows)]
    {
        gdi::read()
    }
    #[cfg(target_os = "macos")]
    {
        macos::read()
    }
    #[cfg(not(any(target_os = "linux", windows, target_os = "macos")))]
    {
        Err(Unread::NoWay(glaukopis_core::tr!("core-cut-no-session")))
    }
}
