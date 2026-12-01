//! macOS: `screencapture`, the program that comes with every macOS, in a
//! child: one file for each display, without a sound (`-x`), in the
//! program's own temporary folder, read and deleted at once. The system
//! asks the user the first time whether Glaukopis may record the screen
//! (*Screen Recording*). The displays' places come from Core Graphics, put
//! in pixels as Tauri puts them (a display's place in points by its own
//! scale), so that each picture lies where its display is.

use std::path::PathBuf;
use std::process::Command;

use core_graphics::display::CGDisplay;
use glaukopis_core::notebook::cut::{Rect, Screen};
use glaukopis_core::tr;

use super::Unread;

/// A display: its place in pixels as Tauri gives a monitor's, and its size in pixels.
struct Display {
    x: i64,
    y: i64,
    width: u32,
    height: u32,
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
    Ok(laid(pictures, &displays))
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
