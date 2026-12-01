//! Linux on X11: the root window read through Xlib, at once and with
//! nothing asked, and the monitors' places in it from RandR. The picture is
//! the whole of the monitors, in their own pixels; the pointer is not in it.

use std::os::raw::{c_int, c_ulong};
use std::ptr;

use glaukopis_core::notebook::cut::{Rect, Screen};
use glaukopis_core::tr;
use x11_dl::{xlib, xrandr};

use super::Unread;

/// An error of X is not the end of the program: a monitor not told is told
/// no monitor.
unsafe extern "C" fn ignore_errors(_: *mut xlib::Display, _: *mut xlib::XErrorEvent) -> c_int {
    0
}

pub fn read() -> Result<Screen, Unread> {
    let failed = |what: &str| Unread::Failed(tr!("core-cut-failed", reason = what));
    let x = xlib::Xlib::open().map_err(|e| failed(&e.to_string()))?;
    let display = unsafe { (x.XOpenDisplay)(ptr::null()) };
    if display.is_null() {
        return Err(failed("the X display could not be opened"));
    }
    let read = (|| {
        let previous = unsafe { (x.XSetErrorHandler)(Some(ignore_errors)) };
        let root = unsafe { (x.XDefaultRootWindow)(display) };
        let mut attributes: xlib::XWindowAttributes = unsafe { std::mem::zeroed() };
        unsafe { (x.XGetWindowAttributes)(display, root, &mut attributes) };
        let (width, height) = (attributes.width.max(0) as u32, attributes.height.max(0) as u32);
        let monitors = monitors(display, root);
        let image = unsafe { (x.XGetImage)(display, root, 0, 0, width, height, !0, xlib::ZPixmap) };
        unsafe { (x.XSetErrorHandler)(previous) };
        if image.is_null() {
            return Err(failed("X gave no picture of the screen"));
        }
        let rgba = rgba_of(unsafe { &*image });
        unsafe { (x.XDestroyImage)(image) };
        let rgba = rgba.ok_or_else(|| failed("a form of pixels that is not read"))?;
        let screen = Screen::from_rgba(width, height, rgba).map_err(|e| failed(&e.to_string()))?;
        let mut screen = screen.with_monitors(monitors);
        screen.origin = Some((0, 0));
        Ok(screen)
    })();
    unsafe { (x.XCloseDisplay)(display) };
    read
}

/// The picture as four bytes a pixel, from one of 24 or 32 bits a pixel kept
/// in 32, as every display of our time keeps it.
fn rgba_of(im: &xlib::XImage) -> Option<Vec<u8>> {
    if im.bits_per_pixel != 32 || im.data.is_null() {
        return None;
    }
    let shift = |mask: c_ulong| mask.trailing_zeros();
    let (rs, gs, bs) = (shift(im.red_mask), shift(im.green_mask), shift(im.blue_mask));
    let (width, height, line) = (im.width as usize, im.height as usize, im.bytes_per_line as usize);
    let data = unsafe { std::slice::from_raw_parts(im.data as *const u8, line * height) };
    let lsb = im.byte_order == xlib::LSBFirst;
    let mut rgba = Vec::with_capacity(width * height * 4);
    for y in 0..height {
        let row = &data[y * line..y * line + width * 4];
        for &bytes in row.as_chunks::<4>().0 {
            let v = if lsb { u32::from_le_bytes(bytes) } else { u32::from_be_bytes(bytes) } as c_ulong;
            rgba.extend_from_slice(&[
                ((v & im.red_mask) >> rs) as u8,
                ((v & im.green_mask) >> gs) as u8,
                ((v & im.blue_mask) >> bs) as u8,
                255,
            ]);
        }
    }
    Some(rgba)
}

/// The monitors RandR tells, active ones, in the root window's pixels; none
/// where RandR is not there.
fn monitors(display: *mut xlib::Display, root: xlib::Window) -> Vec<Rect> {
    let Ok(randr) = xrandr::Xrandr::open() else { return Vec::new() };
    let mut count: c_int = 0;
    let list = unsafe { (randr.XRRGetMonitors)(display, root, xlib::True, &mut count) };
    if list.is_null() {
        return Vec::new();
    }
    let found = unsafe { std::slice::from_raw_parts(list, count.max(0) as usize) }
        .iter()
        .filter(|m| m.x >= 0 && m.y >= 0 && m.width > 0 && m.height > 0)
        .map(|m| Rect::new(m.x as u32, m.y as u32, m.width as u32, m.height as u32))
        .collect();
    unsafe { (randr.XRRFreeMonitors)(list) };
    found
}
