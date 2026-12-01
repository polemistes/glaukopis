//! The trial of stage 1 of `docs/plans/a-part-of-the-screen-cut.md`: asks
//! the system it runs on for the screen, by the way the plan names for that
//! system, and writes down what came. Nothing of it goes into the
//! application.
//!
//!     try-screen [--way <way>] [--report <path>] [--keep <picture>] [--interactive] [--no-register] [--timeout <seconds>]
//!
//! The way is chosen by the system and, on Linux, by the session, unless
//! `--way` names it: `portal`, `grim` or `x11` on Linux, `gdi` on Windows,
//! `screencapture` on macOS.
//!
//! The report is printed as readable lines and as JSON; `--report` writes
//! the JSON to a file too (and the lines beside it, with `.txt`). No picture
//! is kept unless `--keep` names where.

mod report;

#[cfg(target_os = "linux")]
mod grim;
#[cfg(target_os = "macos")]
mod macos;
#[cfg(target_os = "linux")]
mod portal;
#[cfg(any(target_os = "linux", windows))]
mod saved;
#[cfg(windows)]
mod windows;
#[cfg(target_os = "linux")]
mod x11;

use std::path::PathBuf;

pub use report::Report;

pub struct Args {
    pub way: Option<String>,
    pub report: Option<PathBuf>,
    pub keep: Option<PathBuf>,
    pub interactive: bool,
    pub no_register: bool,
    pub timeout: u64,
}

fn args() -> Result<Args, String> {
    let mut args = Args { way: None, report: None, keep: None, interactive: false, no_register: false, timeout: 20 };
    let mut given = std::env::args().skip(1);
    while let Some(arg) = given.next() {
        match arg.as_str() {
            "--way" => args.way = Some(given.next().ok_or("--way needs a way")?),
            "--report" => args.report = Some(given.next().ok_or("--report needs a path")?.into()),
            "--keep" => args.keep = Some(given.next().ok_or("--keep needs a path")?.into()),
            "--interactive" => args.interactive = true,
            "--no-register" => args.no_register = true,
            "--timeout" => {
                args.timeout = given.next().and_then(|s| s.parse().ok()).ok_or("--timeout needs a number of seconds")?
            }
            other => return Err(format!("unknown argument {other}")),
        }
    }
    Ok(args)
}

fn main() {
    let args = match args() {
        Ok(args) => args,
        Err(e) => {
            eprintln!("try-screen: {e}");
            std::process::exit(2);
        }
    };
    let mut r = Report::default();
    describe_system(&mut r);
    run(&mut r, &args);
    r.finish(args.report.as_deref());
}

/// What is known of the system before anything is asked of it.
fn describe_system(r: &mut Report) {
    let var = |name: &str| std::env::var(name).ok();
    r.set("os", std::env::consts::OS);
    r.set("arch", std::env::consts::ARCH);
    r.set(
        "when_unix",
        std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0),
    );
    for name in ["XDG_SESSION_TYPE", "XDG_CURRENT_DESKTOP", "WAYLAND_DISPLAY", "DISPLAY"] {
        r.set(&format!("env_{name}"), var(name));
    }
    r.say(format!(
        "System: {} {}; XDG_SESSION_TYPE={:?}, XDG_CURRENT_DESKTOP={:?}, WAYLAND_DISPLAY={:?}, DISPLAY={:?}",
        std::env::consts::OS,
        std::env::consts::ARCH,
        var("XDG_SESSION_TYPE"),
        var("XDG_CURRENT_DESKTOP"),
        var("WAYLAND_DISPLAY"),
        var("DISPLAY"),
    ));
}

#[cfg(target_os = "linux")]
fn run(r: &mut Report, args: &Args) {
    // The kind of session is read from the session, never from there being
    // an X to ask: a Wayland session has an X server too, for old programs.
    let session = std::env::var("XDG_SESSION_TYPE").unwrap_or_default().to_lowercase();
    let set = |name: &str| std::env::var_os(name).is_some_and(|v| !v.is_empty());
    let by_session = match session.as_str() {
        "wayland" => "portal",
        "x11" => "x11",
        _ if set("WAYLAND_DISPLAY") => "portal",
        _ if set("DISPLAY") => "x11",
        _ => "none",
    };
    let way = args.way.as_deref().unwrap_or(by_session);
    r.set("way", way);
    r.set("way_by_session", by_session);
    r.say(match &args.way {
        Some(way) => format!("Way named: {way} (the session would choose {by_session})"),
        None => format!("Way chosen by the session: {way}"),
    });
    match way {
        "portal" => portal::run(r, args),
        "grim" => grim::run(r, args),
        "x11" => x11::run(r, args),
        "none" => r.say("No session to ask: neither Wayland nor X11 is named."),
        other => r.say(format!("No way called {other} on Linux.")),
    }
}

#[cfg(windows)]
fn run(r: &mut Report, args: &Args) {
    match args.way.as_deref() {
        None | Some("gdi") => {
            r.set("way", "gdi");
            r.say("Way: GDI");
            windows::run(r, args);
        }
        Some(other) => r.say(format!("No way called {other} here.")),
    }
}

#[cfg(target_os = "macos")]
fn run(r: &mut Report, args: &Args) {
    match args.way.as_deref() {
        None | Some("screencapture") => {
            r.set("way", "screencapture");
            r.say("Way: screencapture");
            macos::run(r, args);
        }
        Some(other) => r.say(format!("No way called {other} here.")),
    }
}

#[cfg(not(any(target_os = "linux", windows, target_os = "macos")))]
fn run(r: &mut Report, _args: &Args) {
    r.say("No way is tried on this system.");
}

/// The width and height of a PNG, read from its header.
pub fn png_size(bytes: &[u8]) -> Option<(u32, u32)> {
    if bytes.len() < 24 || &bytes[..8] != b"\x89PNG\r\n\x1a\n" || &bytes[12..16] != b"IHDR" {
        return None;
    }
    let w = u32::from_be_bytes(bytes[16..20].try_into().ok()?);
    let h = u32::from_be_bytes(bytes[20..24].try_into().ok()?);
    Some((w, h))
}
