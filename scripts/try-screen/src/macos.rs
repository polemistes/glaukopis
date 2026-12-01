//! macOS: `screencapture -x` in a child, the displays from Core Graphics
//! and `system_profiler`, the windows from `CGWindowListCopyWindowInfo`.

use crate::report::ms;
use crate::{Args, Report};
use core_foundation::base::{CFType, TCFType};
use core_foundation::dictionary::{CFDictionary, CFDictionaryRef};
use core_foundation::number::CFNumber;
use core_foundation::string::CFString;
use core_graphics::display::CGDisplay;
use core_graphics::geometry::CGRect;
use core_graphics::window::{
    copy_window_info, kCGNullWindowID, kCGWindowListExcludeDesktopElements, kCGWindowListOptionOnScreenOnly,
};
use serde_json::{Value, json};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Instant;

pub fn run(r: &mut Report, args: &Args) {
    let start = Instant::now();
    let count = displays(r);
    profiler(r);
    windows(r);

    let dir = std::env::temp_dir().join(format!("try-screen-{}", std::process::id()));
    let _ = std::fs::create_dir_all(&dir);
    // One file named: is it the main display alone, or all of them?
    let one = capture(r, "one file", &[], &[dir.join("one.png")], args.keep.as_deref());
    // As many files as displays: one each, as the manual says.
    let files: Vec<PathBuf> = (1..=count.max(1)).map(|i| dir.join(format!("each-{i}.png"))).collect();
    let each = capture(r, "a file for each display", &[], &files, None);
    // The first display alone.
    let first = capture(r, "-D 1", &["-D", "1"], &[dir.join("d1.png")], None);
    let _ = std::fs::remove_dir_all(&dir);
    r.set("screencapture", json!({ "one_file": one, "file_each": each, "display_1": first }));
    r.set("total_ms", ms(start));
}

fn capture(r: &mut Report, what: &str, options: &[&str], files: &[PathBuf], keep: Option<&Path>) -> Value {
    let asked = Instant::now();
    let output = Command::new("screencapture").arg("-x").args(options).args(files).output();
    let took = ms(asked);
    let output = match output {
        Ok(output) => output,
        Err(e) => {
            r.say(format!("screencapture ({what}) could not be started: {e}"));
            return json!({ "error": e.to_string() });
        }
    };
    let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
    r.say(format!(
        "screencapture ({what}): exit {:?} in {took} ms{}",
        output.status.code(),
        if stderr.is_empty() { String::new() } else { format!(", stderr: {stderr}") }
    ));
    let mut written = Vec::new();
    for (i, file) in files.iter().enumerate() {
        let Ok(bytes) = std::fs::read(file) else {
            r.say(format!("  {}: not written", file.display()));
            written.push(json!({ "file": file, "written": false }));
            continue;
        };
        let size = crate::png_size(&bytes);
        r.say(format!(
            "  {}: {} bytes, {}",
            file.display(),
            bytes.len(),
            size.map(|(w, h)| format!("{w}x{h} pixels")).unwrap_or("not a PNG".into())
        ));
        if let Some(keep) = keep {
            let keep = if i == 0 { keep.to_path_buf() } else { keep.with_extension(format!("{}.png", i + 1)) };
            match std::fs::write(&keep, &bytes) {
                Ok(()) => r.say(format!("  kept as {}", keep.display())),
                Err(e) => r.say(format!("  not kept: {e}")),
            }
        }
        written.push(json!({
            "file": file, "written": true, "bytes": bytes.len(),
            "width": size.map(|s| s.0), "height": size.map(|s| s.1),
        }));
    }
    json!({
        "exit": output.status.code(), "stderr": stderr, "ms": took, "files": written,
        "pointer_drawn": false,
    })
}

fn displays(r: &mut Report) -> usize {
    let ids = match CGDisplay::active_displays() {
        Ok(ids) => ids,
        Err(e) => {
            r.say(format!("Core Graphics gave no displays: error {e}"));
            return 0;
        }
    };
    let mut list = Vec::new();
    for id in &ids {
        let display = CGDisplay::new(*id);
        let b = display.bounds();
        let mode = display.display_mode();
        let pixels = mode.as_ref().map(|m| (m.pixel_width(), m.pixel_height()));
        r.say(format!(
            "Display {id}: {}x{} points at {},{}; {:?} pixels{}",
            b.size.width,
            b.size.height,
            b.origin.x,
            b.origin.y,
            pixels,
            if display.is_main() { ", main" } else { "" }
        ));
        list.push(json!({
            "id": id, "x": b.origin.x, "y": b.origin.y,
            "width_points": b.size.width, "height_points": b.size.height,
            "width_pixels": pixels.map(|p| p.0), "height_pixels": pixels.map(|p| p.1),
            "main": display.is_main(),
        }));
    }
    r.set("monitors", list);
    ids.len()
}

fn profiler(r: &mut Report) {
    let output = Command::new("system_profiler").args(["SPDisplaysDataType", "-json"]).output();
    let value = output.ok().and_then(|o| serde_json::from_slice::<Value>(&o.stdout).ok()).unwrap_or(Value::Null);
    r.set("system_profiler_displays", value);
}

fn windows(r: &mut Report) {
    let start = Instant::now();
    let Some(array) =
        copy_window_info(kCGWindowListOptionOnScreenOnly | kCGWindowListExcludeDesktopElements, kCGNullWindowID)
    else {
        r.say("CGWindowListCopyWindowInfo gave nothing.");
        r.set("windows", json!({ "told": false }));
        return;
    };
    let mut list = Vec::new();
    let mut titled = 0;
    // The list goes from the front backwards.
    for item in array.iter() {
        let dict: CFDictionary<CFString, CFType> =
            unsafe { CFDictionary::wrap_under_get_rule(*item as CFDictionaryRef) };
        let find = |key: &'static str| dict.find(CFString::from_static_string(key));
        let text = |key| find(key).and_then(|v| v.downcast::<CFString>()).map(|s| s.to_string());
        let number = |key| find(key).and_then(|v| v.downcast::<CFNumber>()).and_then(|n| n.to_i64());
        let owner = text("kCGWindowOwnerName");
        let title = text("kCGWindowName");
        let layer = number("kCGWindowLayer");
        let pid = number("kCGWindowOwnerPID");
        let bounds = find("kCGWindowBounds")
            .and_then(|v| v.downcast::<CFDictionary>())
            .and_then(|d| CGRect::from_dict_representation(&d));
        if title.as_deref().is_some_and(|t| !t.is_empty()) {
            titled += 1;
        }
        let (x, y, w, h) = bounds.map(|b| (b.origin.x, b.origin.y, b.size.width, b.size.height)).unwrap_or_default();
        r.say(format!(
            "  window: {:?} of {:?} layer {:?} at {x},{y} {w}x{h}",
            title.as_deref().unwrap_or(""),
            owner.as_deref().unwrap_or(""),
            layer
        ));
        list.push(json!({
            "owner": owner, "title": title, "layer": layer, "pid": pid,
            "x": x, "y": y, "width": w, "height": h,
        }));
    }
    r.say(format!(
        "Windows told: {} on screen, {titled} with a title (titles are given only with Screen Recording allowed), front first, in {} ms",
        list.len(),
        ms(start)
    ));
    r.set(
        "windows",
        json!({ "told": true, "from": "CGWindowListCopyWindowInfo", "titles_given": titled > 0, "list": list, "ms": ms(start) }),
    );
}
