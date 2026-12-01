//! Linux on Wayland where the desktop has no piece of the portal for the
//! screen: `grim`, an installed program (an optional dependency of the
//! packages, as Pandoc and Tesseract are programs of their own), which
//! reads the screen by the protocol of the wlroots compositors and their
//! kin. `grim -` writes the picture to its output, so no file is left. It
//! asks nothing, and fails at once where the compositor does not offer
//! what it reads (KWin, Mutter).

use std::process::Command;

use glaukopis_core::notebook::cut::Screen;

/// What came of asking `grim`.
#[derive(Debug)]
pub enum Read {
    Given(Screen),
    /// Not installed.
    Missing,
    /// There, and unable to read the screen: what it said.
    Unable(String),
}

pub fn read() -> Read {
    let output = match Command::new("grim").arg("-").output() {
        Ok(output) => output,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
            tracing::info!("grim is not installed");
            return Read::Missing;
        }
        Err(error) => {
            tracing::warn!(%error, "grim could not be started");
            return Read::Unable(error.to_string());
        }
    };
    let said = String::from_utf8_lossy(&output.stderr).trim().to_owned();
    if !output.status.success() {
        tracing::info!(code = ?output.status.code(), said, "grim could not read the screen");
        return Read::Unable(said);
    }
    match Screen::from_image(&output.stdout) {
        Ok(screen) => {
            tracing::info!(width = screen.width, height = screen.height, "the screen was read by grim");
            Read::Given(screen)
        }
        Err(error) => Read::Unable(error.to_string()),
    }
}
