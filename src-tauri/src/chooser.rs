//! The system's own window for choosing the program a file is opened in
//! (record 0161), where the system has one: on Linux the chooser of the
//! desktop portal (`org.freedesktop.portal.OpenURI.OpenFile` asked with
//! `ask`), on Windows its *Open with*. macOS has none, nor a phone: the
//! interface then chooses the program as a file.
//!
//! The system's window opens the file itself in what is chosen, and says
//! nothing of what that was: Glaukopis does not learn the program, and the
//! system keeps the choice as it keeps it.

use std::path::Path;

/// Asks which program the file is opened in, by the system's own window.
/// `Ok(false)` where the system has no such window, or none could be
/// reached: the interface then asks for the program as a file.
pub fn open_asking(path: &Path) -> Result<bool, String> {
    #[cfg(target_os = "linux")]
    {
        portal::open_asking_on(zbus::blocking::Connection::session(), path)
    }
    #[cfg(windows)]
    {
        // The window *Open with* of the shell, as Explorer opens it: it opens
        // the file in what is chosen, and can make that the default.
        use std::os::windows::process::CommandExt;
        const DETACHED_PROCESS: u32 = 0x0000_0008;
        std::process::Command::new("rundll32.exe")
            .arg("shell32.dll,OpenAs_RunDLL")
            .arg(path)
            .creation_flags(DETACHED_PROCESS)
            .spawn()
            .map(|_| true)
            .map_err(|e| e.to_string())
    }
    #[cfg(not(any(target_os = "linux", windows)))]
    {
        let _ = path;
        Ok(false)
    }
}

#[cfg(target_os = "linux")]
mod portal {
    use std::collections::HashMap;
    use std::fs::File;
    use std::path::Path;

    use zbus::zvariant::{Fd, Value};

    const SERVICE: &str = "org.freedesktop.portal.Desktop";
    const OBJECT: &str = "/org/freedesktop/portal/desktop";
    const INTERFACE: &str = "org.freedesktop.portal.OpenURI";

    /// Asks the portal on the bus given, where it could be reached.
    pub fn open_asking_on(bus: zbus::Result<zbus::blocking::Connection>, path: &Path) -> Result<bool, String> {
        match bus {
            Ok(connection) => match open_file(&connection, path) {
                Ok(()) => Ok(true),
                // No portal answers on the bus, or none that has a chooser.
                Err(error) if is_absent(&error) => {
                    tracing::info!(%error, "the desktop portal has no chooser of programs");
                    Ok(false)
                }
                Err(error) => Err(error.to_string()),
            },
            Err(error) => {
                tracing::info!(%error, "the session's bus could not be reached for the chooser of programs");
                Ok(false)
            }
        }
    }

    /// Hands the file to the portal by its descriptor, asking the writer
    /// which program: the call returns once the portal has taken it, and the
    /// chooser goes on by itself.
    pub fn open_file(connection: &zbus::blocking::Connection, path: &Path) -> zbus::Result<()> {
        let file = File::open(path).map_err(|e| zbus::Error::Failure(e.to_string()))?;
        let options: HashMap<&str, Value<'_>> = HashMap::from([("ask", Value::from(true))]);
        connection.call_method(Some(SERVICE), OBJECT, Some(INTERFACE), "OpenFile", &("", Fd::from(&file), options))?;
        Ok(())
    }

    /// Whether the error says that nothing on the bus does what was asked.
    pub fn is_absent(error: &zbus::Error) -> bool {
        match error {
            zbus::Error::MethodError(name, _, _) => matches!(
                name.as_str(),
                "org.freedesktop.DBus.Error.ServiceUnknown"
                    | "org.freedesktop.DBus.Error.UnknownMethod"
                    | "org.freedesktop.DBus.Error.UnknownInterface"
                    | "org.freedesktop.DBus.Error.UnknownObject"
                    | "org.freedesktop.DBus.Error.NameHasNoOwner"
            ),
            zbus::Error::FDO(fdo) => matches!(
                **fdo,
                zbus::fdo::Error::ServiceUnknown(_)
                    | zbus::fdo::Error::UnknownMethod(_)
                    | zbus::fdo::Error::UnknownInterface(_)
                    | zbus::fdo::Error::UnknownObject(_)
                    | zbus::fdo::Error::NameHasNoOwner(_)
            ),
            _ => false,
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        // The portal is never called for real here: a test must open no
        // window on the screen of whoever runs it. A bus that is not there
        // is reached instead, and fails before anything is asked.
        #[test]
        fn a_bus_that_is_not_there_leaves_the_program_to_be_chosen_as_a_file() {
            let dir = tempfile::tempdir().unwrap();
            let file = dir.path().join("page.pdf");
            std::fs::write(&file, b"%PDF-1.4").unwrap();
            let nowhere = format!("unix:path={}", dir.path().join("no-bus").display());
            let bus = zbus::blocking::connection::Builder::address(nowhere.as_str()).and_then(|b| b.build());
            assert_eq!(open_asking_on(bus, &file), Ok(false));
        }

        #[test]
        fn a_portal_that_is_not_there_is_told_from_another_failure() {
            let absent = zbus::Error::FDO(Box::new(zbus::fdo::Error::ServiceUnknown("no portal".into())));
            assert!(is_absent(&absent));
            assert!(!is_absent(&zbus::Error::Failure("the file could not be read".into())));
        }
    }
}
