//! Linux on Wayland where the desktop has no piece of the portal for the
//! screen: `grim`, an installed program that reads the screen through the
//! protocols of wlroots' compositors. The picture comes on its standard
//! output; no file is written. A Wayland program is told nothing of the
//! other windows.

use crate::report::ms;
use crate::{Args, Report};
use serde_json::json;
use std::process::Command;
use std::time::Instant;

pub fn run(r: &mut Report, args: &Args) {
    r.set("windows", json!({ "told": false, "titles_given": false, "list": [] }));
    r.say("Windows: not told (a Wayland program is not told what other windows there are).");
    let asked = Instant::now();
    let output = match Command::new("grim").arg("-").output() {
        Ok(output) => output,
        Err(e) => {
            let found = e.kind() != std::io::ErrorKind::NotFound;
            r.say(if found {
                format!("grim could not be started: {e}")
            } else {
                "grim is not installed (not found on the PATH).".to_string()
            });
            r.set("grim", json!({ "found": found, "error": e.to_string() }));
            return;
        }
    };
    let took = ms(asked);
    let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
    let size = crate::png_size(&output.stdout);
    r.say(format!(
        "grim -: exit {:?} in {took} ms, {} bytes on its output, {}{}",
        output.status.code(),
        output.stdout.len(),
        size.map(|(w, h)| format!("{w}x{h} pixels")).unwrap_or("no PNG".into()),
        if stderr.is_empty() { String::new() } else { format!("; stderr: {stderr}") }
    ));
    if let (Some(path), Some(_)) = (&args.keep, size) {
        match std::fs::write(path, &output.stdout) {
            Ok(()) => r.say(format!("Kept as {}", path.display())),
            Err(e) => r.say(format!("Not kept: {e}")),
        }
    }
    r.set(
        "grim",
        json!({
            "found": true, "exit": output.status.code(), "stderr": stderr, "ms": took,
            "bytes": output.stdout.len(),
            "width": size.map(|s| s.0), "height": size.map(|s| s.1),
        }),
    );
    r.set("total_ms", took);
}
