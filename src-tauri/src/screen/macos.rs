//! macOS: `screencapture`, the program that comes with every macOS, in a
//! child: one file for each display, without a sound (`-x`), in the
//! program's own temporary folder, read and deleted at once. The system
//! asks the user the first time whether Glaukopis may record the screen
//! (*Screen Recording*). The displays' places come from Core Graphics, put
//! in pixels as Tauri puts them (a display's place in points by its own
//! scale), so that each picture lies where its display is. The windows on
//! the screen are told by Core Graphics too, the one in front first, with
//! their titles (which it gives once *Screen Recording* is allowed, as the
//! cut needs it to be) and their programs.

use std::path::PathBuf;
use std::process::Command;

use core_foundation::base::{CFType, TCFType};
use core_foundation::dictionary::{CFDictionary, CFDictionaryRef};
use core_foundation::number::CFNumber;
use core_foundation::string::CFString;
use core_graphics::display::CGDisplay;
use core_graphics::geometry::CGRect;
use core_graphics::window::{
    copy_window_info, kCGNullWindowID, kCGWindowListExcludeDesktopElements, kCGWindowListOptionOnScreenOnly,
};
use glaukopis_core::notebook::cut::{Rect, Screen, ShownWindow};
use glaukopis_core::tr;

use super::Unread;

/// A display: its place in pixels as Tauri gives a monitor's, and its size
/// in pixels; and its place and size in points, with how many pixels a
/// point is, by which a window's place in points is put in its pixels.
struct Display {
    x: i64,
    y: i64,
    width: u32,
    height: u32,
    points: CGRect,
    scale: f64,
}

fn displays() -> Vec<Display> {
    let Ok(ids) = CGDisplay::active_displays() else { return Vec::new() };
    ids.into_iter()
        .filter_map(|id| {
            let display = CGDisplay::new(id);
            let bounds = display.bounds();
            let mode = display.display_mode()?;
            let (width, height) = (mode.pixel_width() as u32, mode.pixel_height() as u32);
            let scale = if bounds.size.width > 0.0 { width as f64 / bounds.size.width } else { 1.0 };
            Some(Display {
                x: (bounds.origin.x * scale).round() as i64,
                y: (bounds.origin.y * scale).round() as i64,
                width,
                height,
                points: bounds,
                scale,
            })
        })
        .collect()
}

pub fn read() -> Result<Screen, Unread> {
    let displays = displays();
    let count = displays.len().max(1);
    let dir = std::env::temp_dir().join(format!("glaukopis-cut-{}", std::process::id()));
    std::fs::create_dir_all(&dir).map_err(|e| Unread::Failed(tr!("core-cut-failed", reason = e.to_string())))?;
    let files: Vec<PathBuf> = (1..=count).map(|n| dir.join(format!("{n}.png"))).collect();
    let output = Command::new("screencapture").arg("-x").args(&files).output();
    let pictures: Vec<Option<Screen>> =
        files.iter().map(|f| std::fs::read(f).ok().and_then(|bytes| Screen::from_image(&bytes).ok())).collect();
    let _ = std::fs::remove_dir_all(&dir);
    let output = output.map_err(|e| Unread::Failed(tr!("core-cut-failed", reason = e.to_string())))?;
    if !output.status.success() || pictures.iter().all(Option::is_none) {
        tracing::warn!(code = ?output.status.code(), said = %String::from_utf8_lossy(&output.stderr).trim(), "screencapture gave no picture");
        return Err(Unread::NoWay(tr!("core-cut-not-allowed")));
    }
    let pictures: Vec<Screen> = pictures.into_iter().flatten().collect();
    let mut screen = laid(pictures, &displays);
    if let Some(origin) = screen.origin {
        screen.windows = windows(&displays, origin, screen.width, screen.height);
    }
    Ok(screen)
}

/// The windows shown on the screen, the one in front first, as Core
/// Graphics tells them, the ordinary ones only (of the layer nought: not
/// the menu bar, the Dock or the desktop): where each lies in the picture,
/// the part on each display put in that display's pixels, with its title
/// and its program.
fn windows(displays: &[Display], origin: (i32, i32), width: u32, height: u32) -> Vec<ShownWindow> {
    let Some(list) =
        copy_window_info(kCGWindowListOptionOnScreenOnly | kCGWindowListExcludeDesktopElements, kCGNullWindowID)
    else {
        return Vec::new();
    };
    list.iter()
        .filter_map(|item| {
            let dict: CFDictionary<CFString, CFType> =
                unsafe { CFDictionary::wrap_under_get_rule(*item as CFDictionaryRef) };
            let find = |key: &'static str| dict.find(CFString::from_static_string(key));
            let text =
                |key| find(key).and_then(|v| v.downcast::<CFString>()).map(|s| s.to_string()).unwrap_or_default();
            let layer = find("kCGWindowLayer").and_then(|v| v.downcast::<CFNumber>()).and_then(|n| n.to_i64());
            if layer != Some(0) {
                return None;
            }
            let bounds = find("kCGWindowBounds")
                .and_then(|v| v.downcast::<CFDictionary>())
                .and_then(|d| CGRect::from_dict_representation(&d))?;
            // Each part of it on a display, in that display's pixels; it lies where they lie together.
            let parts: Vec<(i64, i64, i64, i64)> = displays
                .iter()
                .filter_map(|d| {
                    let p = d.points;
                    let left = bounds.origin.x.max(p.origin.x);
                    let top = bounds.origin.y.max(p.origin.y);
                    let right = (bounds.origin.x + bounds.size.width).min(p.origin.x + p.size.width);
                    let bottom = (bounds.origin.y + bounds.size.height).min(p.origin.y + p.size.height);
                    let px = |v: f64, o: f64, at: i64| at + ((v - o) * d.scale).round() as i64;
                    (right > left && bottom > top).then(|| {
                        (
                            px(left, p.origin.x, d.x),
                            px(top, p.origin.y, d.y),
                            px(right, p.origin.x, d.x),
                            px(bottom, p.origin.y, d.y),
                        )
                    })
                })
                .collect();
            let whole =
                parts.iter().copied().reduce(|a, b| (a.0.min(b.0), a.1.min(b.1), a.2.max(b.2), a.3.max(b.3)))?;
            let rect = Rect::of_desktop(whole, origin, width, height)?;
            Some(ShownWindow { rect, program: text("kCGWindowOwnerName"), title: text("kCGWindowName") })
        })
        .collect()
}

/// The pictures of the displays in one, each where its display is, with the
/// displays as its monitors. Where they cannot be laid so (a picture not of
/// its display's size, or two that would lie over each other, as displays of
/// different scales may), side by side, with no monitors: the window that
/// marks then shows the whole fitted.
fn laid(pictures: Vec<Screen>, displays: &[Display]) -> Screen {
    if pictures.len() == 1 && displays.len() <= 1 {
        let mut one = pictures.into_iter().next().unwrap();
        let rect = Rect::new(0, 0, one.width, one.height);
        let origin = displays.first().map(|d| (d.x as i32, d.y as i32)).unwrap_or((0, 0));
        one = one.with_monitors([rect]);
        one.origin = Some(origin);
        return one;
    }
    let fits = pictures.len() == displays.len()
        && pictures.iter().zip(displays).all(|(p, d)| p.width == d.width && p.height == d.height);
    let (left, top) =
        (displays.iter().map(|d| d.x).min().unwrap_or(0), displays.iter().map(|d| d.y).min().unwrap_or(0));
    let rects: Vec<Rect> = if fits {
        displays.iter().map(|d| Rect::new((d.x - left) as u32, (d.y - top) as u32, d.width, d.height)).collect()
    } else {
        Vec::new()
    };
    let overlap = rects.iter().enumerate().any(|(i, a)| {
        rects[i + 1..]
            .iter()
            .any(|b| a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height)
    });
    let rects = if fits && !overlap {
        rects
    } else {
        let mut at = 0;
        pictures
            .iter()
            .map(|p| {
                let r = Rect::new(at, 0, p.width, p.height);
                at += p.width;
                r
            })
            .collect()
    };
    let width = rects.iter().map(|r| r.x + r.width).max().unwrap_or(1);
    let height = rects.iter().map(|r| r.y + r.height).max().unwrap_or(1);
    let mut rgba = vec![0u8; width as usize * height as usize * 4];
    for (p, r) in pictures.iter().zip(&rects) {
        for row in 0..p.height as usize {
            let from = row * p.width as usize * 4;
            let to = ((r.y as usize + row) * width as usize + r.x as usize) * 4;
            rgba[to..to + p.width as usize * 4].copy_from_slice(&p.rgba[from..from + p.width as usize * 4]);
        }
    }
    let whole = Screen::from_rgba(width, height, rgba).expect("as many bytes as pixels");
    if fits && !overlap {
        let mut whole = whole.with_monitors(rects);
        whole.origin = Some((left as i32, top as i32));
        whole
    } else {
        whole
    }
}
