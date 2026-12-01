//! Linux: the way is chosen by the session, never by there being an X to
//! ask (a Wayland session has an X server too, for old programs, through
//! which the screen is black). On Wayland the portal is asked first, and
//! `grim` only where the desktop has no piece of the portal for the screen.

use std::ffi::OsString;

use glaukopis_core::notebook::cut::Screen;
use glaukopis_core::tr;

use super::{Unread, grim, portal, x11};

/// The kind of session the program was started in.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Session {
    Wayland,
    X11,
    /// Neither is named: started outside a desktop.
    None,
}

/// The session, from what it says of itself: `XDG_SESSION_TYPE` where it
/// says X11; else Wayland where `WAYLAND_DISPLAY` names a display; else X11
/// where `DISPLAY` names one. An empty variable names nothing, so that a
/// program started with `WAYLAND_DISPLAY` emptied (as the e2e harness
/// starts it, on an X display of its own) is not taken to be on Wayland,
/// whatever `XDG_SESSION_TYPE` it was left with.
pub fn session_of(kind: Option<OsString>, wayland: Option<OsString>, display: Option<OsString>) -> Session {
    let named = |v: &Option<OsString>| v.as_ref().is_some_and(|v| !v.is_empty());
    let kind = kind.map(|k| k.to_string_lossy().trim().to_ascii_lowercase()).unwrap_or_default();
    if kind == "x11" {
        return if named(&display) { Session::X11 } else { Session::None };
    }
    if named(&wayland) {
        Session::Wayland
    } else if named(&display) {
        Session::X11
    } else {
        Session::None
    }
}

/// The session this program is in.
pub fn session() -> Session {
    session_of(std::env::var_os("XDG_SESSION_TYPE"), std::env::var_os("WAYLAND_DISPLAY"), std::env::var_os("DISPLAY"))
}

/// The desktop's name as the session gives it (`XDG_CURRENT_DESKTOP`), for
/// saying what is missing; none where it gives none.
fn desktop() -> String {
    std::env::var("XDG_CURRENT_DESKTOP")
        .ok()
        .map(|d| d.replace(':', ", "))
        .filter(|d| !d.trim().is_empty())
        .unwrap_or_else(|| "none".into())
}

pub fn read() -> Result<Screen, Unread> {
    let session = session();
    tracing::info!(?session, "the screen is read by the way of the session");
    match session {
        Session::X11 => x11::read(),
        Session::Wayland => {
            let asked = match zbus::blocking::Connection::session() {
                Ok(bus) => portal::read(&bus),
                Err(error) => {
                    tracing::info!(%error, "the session's bus could not be reached: no portal to ask");
                    portal::Asked::NoPiece
                }
            };
            match asked {
                portal::Asked::Given(screen) => Ok(screen),
                portal::Asked::GivenUp => Err(Unread::GivenUp),
                portal::Asked::Failed(reason) => Err(Unread::Failed(tr!("core-cut-failed", reason = reason))),
                portal::Asked::NoPiece => match grim::read() {
                    grim::Read::Given(screen) => Ok(screen),
                    grim::Read::Missing => Err(Unread::NoWay(tr!("core-cut-no-way", desktop = desktop()))),
                    grim::Read::Unable(said) => {
                        tracing::info!(said, "grim cannot read the screen of this desktop");
                        Err(Unread::NoWay(tr!("core-cut-no-way", desktop = desktop())))
                    }
                },
            }
        }
        Session::None => Err(Unread::NoWay(tr!("core-cut-no-session"))),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn of(kind: Option<&str>, wayland: Option<&str>, display: Option<&str>) -> Session {
        session_of(kind.map(OsString::from), wayland.map(OsString::from), display.map(OsString::from))
    }

    #[test]
    fn the_session_is_read_from_what_it_says_of_itself() {
        assert_eq!(of(Some("wayland"), Some("wayland-1"), Some(":0")), Session::Wayland, "Xwayland is no way in");
        assert_eq!(of(Some("x11"), None, Some(":0")), Session::X11);
        assert_eq!(of(Some("X11"), Some("wayland-1"), Some(":0")), Session::X11, "the session says X11");
        assert_eq!(of(None, Some("wayland-0"), None), Session::Wayland);
        assert_eq!(of(Some("tty"), None, Some(":1")), Session::X11);
        assert_eq!(of(None, None, None), Session::None);
        assert_eq!(of(Some("x11"), None, None), Session::None);
    }

    #[test]
    fn an_empty_wayland_display_is_no_wayland() {
        // As the e2e harness starts the program: on an X display of its own,
        // `WAYLAND_DISPLAY` emptied, whatever session it was started from.
        assert_eq!(of(Some("wayland"), Some(""), Some(":99")), Session::X11);
        assert_eq!(of(Some("wayland"), Some(""), None), Session::None);
        assert_eq!(of(Some("wayland"), Some(""), Some("")), Session::None);
    }
}
